package com.bybora.marketdesk;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.Looper;
import android.provider.Settings;
import android.util.Log;

import com.microsoft.signalr.HubConnection;
import com.microsoft.signalr.HubConnectionBuilder;
import com.microsoft.signalr.HubConnectionState;

import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import okhttp3.WebSocket;
import okhttp3.WebSocketListener;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * Keeps active user-created price alerts alive after the WebView/Activity is closed.
 *
 * Forex is monitored by the same MT5-backed BiQuote SignalR tick feed used by the chart.
 * Binance Spot and Futures use trade WebSockets. Less-liquid/other instruments fall back
 * to the provider's public quote endpoint on a slower cadence.
 */
public final class PriceAlertMonitorService extends Service {
    private static final String TAG = "ByboraPriceAlerts";
    private static final String PREFS_NAME = "bybora_background_price_alerts";
    private static final String ALERTS_KEY = "alerts_json";
    private static final String SERVICE_CHANNEL_ID = "bybora_alert_monitor_status";
    private static final String PRICE_CHANNEL_ID = "bybora_price_alert_sound_v2";
    private static final int SERVICE_NOTIFICATION_ID = 28100;
    private static final long FALLBACK_POLL_SECONDS = 15L;
    private static final long STREAM_STALE_MS = 25000L;
    private static final String BIQUOTE_HUB = "https://biquote.io/hubs/tick";
    public static volatile boolean monitorRunning = false;

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final Object alertsLock = new Object();
    private ScheduledExecutorService worker;
    private PowerManager.WakeLock cpuWakeLock;
    private ConnectivityManager connectivityManager;
    private ConnectivityManager.NetworkCallback networkCallback;
    private OkHttpClient httpClient;
    private HubConnection biQuoteConnection;
    private WebSocket binanceSpotSocket;
    private WebSocket binanceFuturesSocket;
    private String biQuoteSignature = "";
    private String spotSignature = "";
    private String futuresSignature = "";
    private final Set<String> subscribedForex = new HashSet<>();
    private final java.util.concurrent.ConcurrentHashMap<String, Long> streamReceivedAt =
            new java.util.concurrent.ConcurrentHashMap<>();
    private volatile boolean hasValidatedNetwork = false;
    private long lastAlertStatePersistAt = 0L;

    public static boolean syncAlerts(Context context, String json) {
        SharedPreferences prefs = context.getApplicationContext()
                .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String safeJson = json == null ? "[]" : json;
        prefs.edit().putString(ALERTS_KEY, safeJson).apply();

        boolean active = hasActiveAlerts(safeJson);
        if (!active) {
            context.getApplicationContext().stopService(
                    new Intent(context.getApplicationContext(), PriceAlertMonitorService.class));
            return true;
        }

        if (Build.VERSION.SDK_INT >= 33 &&
                context.checkSelfPermission("android.permission.POST_NOTIFICATIONS")
                        != android.content.pm.PackageManager.PERMISSION_GRANTED) {
            return false;
        }

        Intent intent = new Intent(context.getApplicationContext(), PriceAlertMonitorService.class);
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.getApplicationContext().startForegroundService(intent);
            } else {
                context.getApplicationContext().startService(intent);
            }
            return true;
        } catch (RuntimeException exception) {
            Log.e(TAG, "Background alert service could not be started", exception);
            return false;
        }
    }

    public static String getStoredAlerts(Context context) {
        return context.getApplicationContext()
                .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .getString(ALERTS_KEY, "[]");
    }

    public static boolean hasActiveAlerts(Context context) {
        return hasActiveAlerts(getStoredAlerts(context));
    }

    private static boolean hasActiveAlerts(String json) {
        try {
            JSONArray array = new JSONArray(json);
            for (int i = 0; i < array.length(); i++) {
                JSONObject alert = array.optJSONObject(i);
                if (alert != null && alert.optBoolean("active", false)
                        && !alert.optBoolean("triggered", false)) return true;
            }
        } catch (Exception ignored) {
        }
        return false;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannels();
        PowerManager powerManager = (PowerManager) getSystemService(POWER_SERVICE);
        if (powerManager != null) {
            cpuWakeLock = powerManager.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK,
                    "BYBORA:PriceAlertMonitor");
            cpuWakeLock.setReferenceCounted(false);
        }
        httpClient = new OkHttpClient.Builder()
                .connectTimeout(8, TimeUnit.SECONDS)
                .readTimeout(8, TimeUnit.SECONDS)
                .writeTimeout(8, TimeUnit.SECONDS)
                .pingInterval(20, TimeUnit.SECONDS)
                .build();
        worker = Executors.newSingleThreadScheduledExecutor();
        connectivityManager = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
        registerNetworkCallback();
        worker.scheduleWithFixedDelay(this::refreshFeedsAndFallbackQuotes,
                0, FALLBACK_POLL_SECONDS, TimeUnit.SECONDS);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        startForeground(SERVICE_NOTIFICATION_ID, buildServiceNotification("Etkin alarmlar izleniyor"));
        monitorRunning = true;
        if (!hasActiveAlerts(this)) {
            stopSelf(startId);
            return START_NOT_STICKY;
        }
        if (hasValidatedNetwork) acquireCpuWakeLock();
        if (worker != null) worker.execute(this::refreshFeedsAndFallbackQuotes);
        return START_STICKY;
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void registerNetworkCallback() {
        if (connectivityManager == null || Build.VERSION.SDK_INT < 24) return;
        networkCallback = new ConnectivityManager.NetworkCallback() {
            @Override
            public void onAvailable(Network network) {
                hasValidatedNetwork = true;
                acquireCpuWakeLock();
                executeWorker(() -> {
                    stopBiQuoteConnection();
                    closeSocket(binanceSpotSocket); binanceSpotSocket = null; spotSignature = "";
                    closeSocket(binanceFuturesSocket); binanceFuturesSocket = null; futuresSignature = "";
                    refreshFeedsAndFallbackQuotes();
                });
            }

            @Override
            public void onCapabilitiesChanged(Network network, NetworkCapabilities capabilities) {
                boolean validated = capabilities != null
                        && capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                        && capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
                hasValidatedNetwork = validated;
                if (validated) {
                    acquireCpuWakeLock();
                    executeWorker(PriceAlertMonitorService.this::refreshFeedsAndFallbackQuotes);
                } else {
                    releaseCpuWakeLock();
                }
            }

            @Override
            public void onLost(Network network) {
                hasValidatedNetwork = false;
                releaseCpuWakeLock();
                executeWorker(PriceAlertMonitorService.this::stopBiQuoteConnection);
            }
        };
        try {
            connectivityManager.registerDefaultNetworkCallback(networkCallback);
            Network active = connectivityManager.getActiveNetwork();
            NetworkCapabilities capabilities = active == null ? null
                    : connectivityManager.getNetworkCapabilities(active);
            hasValidatedNetwork = capabilities != null
                    && capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                    && capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
        } catch (Exception exception) {
            Log.w(TAG, "Network callback registration failed", exception);
        }
    }

    private void executeWorker(Runnable action) {
        if (worker != null && !worker.isShutdown()) {
            try { worker.execute(action); } catch (RuntimeException ignored) {}
        }
    }

    private JSONArray readAlerts() {
        try {
            return new JSONArray(getSharedPreferences(PREFS_NAME, MODE_PRIVATE)
                    .getString(ALERTS_KEY, "[]"));
        } catch (Exception exception) {
            return new JSONArray();
        }
    }

    private void refreshFeedsAndFallbackQuotes() {
        if (worker == null || worker.isShutdown()) return;
        JSONArray alerts = readAlerts();
        List<JSONObject> active = new ArrayList<>();
        for (int i = 0; i < alerts.length(); i++) {
            JSONObject item = alerts.optJSONObject(i);
            if (item != null && item.optBoolean("active", false)
                    && !item.optBoolean("triggered", false)) active.add(item);
        }
        if (active.isEmpty()) {
            stopSelf();
            return;
        }

        if (!hasValidatedNetwork) {
            releaseCpuWakeLock();
            updateServiceNotification("İnternet bekleniyor · " + active.size() + " alarm");
            return;
        }
        acquireCpuWakeLock();

        List<String> forexSymbols = new ArrayList<>();
        List<String> spotPairs = new ArrayList<>();
        List<String> futuresPairs = new ArrayList<>();
        for (JSONObject alert : active) {
            String type = alert.optString("type", "");
            String provider = alert.optString("provider", "");
            String id = alert.optString("symbol", "");
            String pair = alert.optString("pair", "");
            if ("forex".equals(type)) {
                String symbol = biQuoteSymbol(pair.isEmpty() ? id : pair);
                if (!symbol.isEmpty() && !forexSymbols.contains(symbol)) forexSymbols.add(symbol);
            } else if ("binanceFutures".equals(provider) || id.startsWith("BINANCE-FUTURES:")) {
                String symbol = pair.isEmpty() ? id.substring(id.indexOf(':') + 1) : pair;
                if (isSafeBinanceSymbol(symbol) && !futuresPairs.contains(symbol.toLowerCase(Locale.US)))
                    futuresPairs.add(symbol.toLowerCase(Locale.US));
            } else if ("binanceSpot".equals(provider) || id.startsWith("BINANCE:")) {
                String symbol = pair.isEmpty() ? id.substring(id.indexOf(':') + 1) : pair;
                if (isSafeBinanceSymbol(symbol) && !spotPairs.contains(symbol.toLowerCase(Locale.US)))
                    spotPairs.add(symbol.toLowerCase(Locale.US));
            }
        }

        syncBiQuote(forexSymbols);
        syncBinanceSockets(spotPairs, futuresPairs);
        pollNonStreamedAlerts(active);
        updateServiceNotification("Canlı akış · " + active.size() + " etkin alarm");
    }

    private void syncBiQuote(List<String> wanted) {
        Set<String> next = new HashSet<>(wanted);
        if (next.isEmpty()) {
            stopBiQuoteConnection();
            return;
        }
        if (biQuoteConnection != null
                && biQuoteConnection.getConnectionState() == HubConnectionState.CONNECTED
                && biQuoteSignature.equals(joinSorted(next))) return;

        if (biQuoteConnection != null) {
            try { biQuoteConnection.stop().blockingAwait(); } catch (Exception ignored) {}
            biQuoteConnection = null;
        }
        subscribedForex.clear();
        biQuoteSignature = joinSorted(next);
        try {
            HubConnection connection = HubConnectionBuilder.create(BIQUOTE_HUB).build();
            connection.on("ReceiveTick", (BiQuoteTick tick) -> handleBiQuoteTick(tick), BiQuoteTick.class);
            connection.onClosed(error -> executeWorker(() -> {
                if (biQuoteConnection == connection) {
                    biQuoteConnection = null;
                    subscribedForex.clear();
                    biQuoteSignature = "";
                }
            }));
            connection.start().blockingAwait();
            connection.invoke("Subscribe",
                    new Object[]{next.toArray(new String[0])}).blockingAwait();
            biQuoteConnection = connection;
            subscribedForex.addAll(next);
            for (String symbol : next) {
                try {
                    BiQuoteTick latest = connection.invoke(BiQuoteTick.class,
                            "GetLatestTick", new Object[]{symbol}).blockingGet();
                    handleBiQuoteTick(latest);
                } catch (Exception ignored) {
                }
            }
        } catch (Exception exception) {
            Log.w(TAG, "BiQuote background tick connection failed", exception);
            biQuoteConnection = null;
            biQuoteSignature = "";
            worker.schedule(() -> refreshFeedsAndFallbackQuotes(), 5, TimeUnit.SECONDS);
        }
    }

    private void stopBiQuoteConnection() {
        if (biQuoteConnection != null) {
            try { biQuoteConnection.stop().blockingAwait(); } catch (Exception ignored) {}
        }
        biQuoteConnection = null;
        biQuoteSignature = "";
        subscribedForex.clear();
    }

    private void handleBiQuoteTick(BiQuoteTick tick) {
        if (tick == null || tick.symbol == null) return;
        double price = tick.mid != null && tick.mid > 0 ? tick.mid
                : tick.bid != null && tick.ask != null && tick.bid > 0 && tick.ask > 0
                ? (tick.bid + tick.ask) / 2.0 : Double.NaN;
        if (!Double.isFinite(price) || price <= 0) return;
        String symbol = biQuoteSymbol(tick.symbol);
        if (symbol.isEmpty()) return;
        streamReceivedAt.put("FX:" + symbol, System.currentTimeMillis());
        evaluatePrice(symbol, price);
    }

    private void syncBinanceSockets(List<String> spotPairs, List<String> futuresPairs) {
        String nextSpot = joinSorted(new HashSet<>(spotPairs));
        String nextFutures = joinSorted(new HashSet<>(futuresPairs));
        if (!nextSpot.equals(spotSignature)) {
            closeSocket(binanceSpotSocket);
            binanceSpotSocket = null;
            spotSignature = nextSpot;
            if (!spotPairs.isEmpty()) binanceSpotSocket = openBinanceSocket(
                    "wss://stream.binance.com:9443/stream?streams=",
                    spotPairs, false);
        }
        if (!nextFutures.equals(futuresSignature)) {
            closeSocket(binanceFuturesSocket);
            binanceFuturesSocket = null;
            futuresSignature = nextFutures;
            if (!futuresPairs.isEmpty()) binanceFuturesSocket = openBinanceSocket(
                    "wss://fstream.binance.com/stream?streams=",
                    futuresPairs, true);
        }
    }

    private WebSocket openBinanceSocket(String endpoint, List<String> pairs, boolean futures) {
        if (httpClient == null || pairs.isEmpty()) return null;
        List<String> streams = new ArrayList<>();
        for (String pair : pairs) streams.add(pair + "@trade");
        Request request = new Request.Builder()
                .url(endpoint + joinWithSeparator(streams, "/"))
                .header("User-Agent", "BYBORA-Market-Desk/2.3")
                .build();
        return httpClient.newWebSocket(request, new WebSocketListener() {
            @Override
            public void onMessage(WebSocket webSocket, String text) {
                try {
                    JSONObject root = new JSONObject(text);
                    JSONObject data = root.optJSONObject("data");
                    if (data == null) data = root;
                    String symbol = data.optString("s", "").toUpperCase(Locale.US);
                    double price = data.optDouble("p", Double.NaN);
                    if (!symbol.isEmpty() && Double.isFinite(price) && price > 0) {
                        streamReceivedAt.put((futures ? "FUT:" : "SPOT:") + symbol,
                                System.currentTimeMillis());
                        evaluatePrice(symbol, futures ? "binanceFutures" : "binanceSpot", price);
                    }
                } catch (Exception exception) {
                    Log.w(TAG, "Binance tick parse failed", exception);
                }
            }

            @Override
            public void onFailure(WebSocket webSocket, Throwable throwable, Response response) {
                Log.w(TAG, (futures ? "Futures" : "Spot") + " WebSocket interrupted", throwable);
                executeWorker(() -> {
                    if (futures && binanceFuturesSocket == webSocket) {
                        binanceFuturesSocket = null; futuresSignature = "";
                    } else if (!futures && binanceSpotSocket == webSocket) {
                        binanceSpotSocket = null; spotSignature = "";
                    }
                });
            }

            @Override
            public void onClosed(WebSocket webSocket, int code, String reason) {
                executeWorker(() -> {
                    if (futures && binanceFuturesSocket == webSocket) {
                        binanceFuturesSocket = null; futuresSignature = "";
                    } else if (!futures && binanceSpotSocket == webSocket) {
                        binanceSpotSocket = null; spotSignature = "";
                    }
                });
            }
        });
    }

    private void pollNonStreamedAlerts(List<JSONObject> alerts) {
        for (JSONObject alert : alerts) {
            if (!alert.optBoolean("active", false) || alert.optBoolean("triggered", false)) continue;
            String type = alert.optString("type", "");
            String provider = alert.optString("provider", "");
            String id = alert.optString("symbol", "");
            String pair = alert.optString("pair", "");
            String key = type.equals("forex") ? "FX:" + biQuoteSymbol(pair)
                    : (provider.equals("binanceFutures") || id.startsWith("BINANCE-FUTURES:")
                    ? "FUT:" + (pair.isEmpty() ? id.substring(id.indexOf(':') + 1) : pair).toUpperCase(Locale.US)
                    : (provider.equals("binanceSpot") || id.startsWith("BINANCE:")
                    ? "SPOT:" + (pair.isEmpty() ? id.substring(id.indexOf(':') + 1) : pair).toUpperCase(Locale.US)
                    : ""));
            Long lastStream = key.isEmpty() ? null : streamReceivedAt.get(key);
            if (lastStream != null && System.currentTimeMillis() - lastStream < STREAM_STALE_MS) continue;
            double price = fetchFallbackPrice(alert);
            if (Double.isFinite(price) && price > 0) {
                String normalizedKey = type.equals("forex")
                        ? biQuoteSymbol(pair.isEmpty() ? id : pair) : id;
                evaluatePrice(normalizedKey, price, alert);
            }
        }
    }

    private double fetchFallbackPrice(JSONObject alert) {
        String id = alert.optString("symbol", "");
        String pair = alert.optString("pair", "");
        String type = alert.optString("type", "");
        String provider = alert.optString("provider", "");

        try {
            if (type.equals("forex")) {
                String fx = biQuoteSymbol(pair.isEmpty() ? id : pair);
                if (!fx.isEmpty()) {
                    JSONObject tick = httpGetJson("https://biquote.io/api/" + fx + "?allowStale=false");
                    double mid = tick.optDouble("mid", Double.NaN);
                    if (Double.isFinite(mid) && mid > 0) return mid;
                    double bid = tick.optDouble("bid", Double.NaN), ask = tick.optDouble("ask", Double.NaN);
                    if (bid > 0 && ask > 0) return (bid + ask) / 2.0;
                }
                String yahooPair = pair.endsWith("=X") ? pair : pair.replace("/", "") + "=X";
                return fetchYahooPrice(yahooPair);
            }
            if (type.equals("gold") || id.equals("GOLD:GRAM_TRY")) {
                double gold = fetchYahooPrice("GC=F");
                double usdTry = fetchYahooPrice("USDTRY=X");
                return gold * usdTry / 31.1034768;
            }
            if (provider.equals("binanceFutures") || id.startsWith("BINANCE-FUTURES:")) {
                String symbol = pair.isEmpty() ? id.substring(id.indexOf(':') + 1) : pair;
                JSONObject result = httpGetJson("https://fapi.binance.com/fapi/v1/ticker/price?symbol=" + symbol);
                return result.optDouble("price", Double.NaN);
            }
            if (provider.equals("binanceSpot") || id.startsWith("BINANCE:")) {
                String symbol = pair.isEmpty() ? id.substring(id.indexOf(':') + 1) : pair;
                JSONObject result = httpGetJson("https://data-api.binance.vision/api/v3/ticker/price?symbol=" + symbol);
                return result.optDouble("price", Double.NaN);
            }
            if (provider.equals("okxSpot") || provider.equals("okxSwap") || id.startsWith("OKX:")) {
                String instrument = pair.isEmpty() ? id.substring(id.indexOf(':') + 1) : pair;
                JSONObject result = httpGetJson("https://www.okx.com/api/v5/market/ticker?instId=" + instrument);
                JSONArray data = result.optJSONArray("data");
                return data == null || data.length() == 0 ? Double.NaN
                        : data.optJSONObject(0).optDouble("last", Double.NaN);
            }
            String yahooPair = pair;
            if (type.equals("bist") && !yahooPair.endsWith(".IS")) yahooPair += ".IS";
            return fetchYahooPrice(yahooPair);
        } catch (Exception exception) {
            Log.w(TAG, "Fallback quote failed for " + id, exception);
            return Double.NaN;
        }
    }

    private double fetchYahooPrice(String symbol) throws Exception {
        String encoded = URLEncoder.encode(symbol, "UTF-8").replace("+", "%20");
        JSONObject root = httpGetJson("https://query1.finance.yahoo.com/v8/finance/chart/"
                + encoded + "?range=1d&interval=1m");
        JSONObject chart = root.optJSONObject("chart");
        JSONArray result = chart == null ? null : chart.optJSONArray("result");
        JSONObject first = result == null || result.length() == 0 ? null : result.optJSONObject(0);
        JSONObject meta = first == null ? null : first.optJSONObject("meta");
        return meta == null ? Double.NaN : meta.optDouble("regularMarketPrice", Double.NaN);
    }

    private JSONObject httpGetJson(String endpoint) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(endpoint).openConnection();
        connection.setRequestMethod("GET");
        connection.setConnectTimeout(5000);
        connection.setReadTimeout(6000);
        connection.setUseCaches(false);
        connection.setRequestProperty("Accept", "application/json");
        connection.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36");
        try {
            int status = connection.getResponseCode();
            InputStream stream = status >= 400 ? connection.getErrorStream() : connection.getInputStream();
            if (stream == null) return new JSONObject();
            StringBuilder body = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(stream, StandardCharsets.UTF_8))) {
                String line;
                while ((line = reader.readLine()) != null) body.append(line);
            }
            if (status < 200 || status >= 300) throw new IllegalStateException("HTTP " + status);
            return new JSONObject(body.toString());
        } finally {
            connection.disconnect();
        }
    }

    private void evaluatePrice(String symbolOrId, double price) {
        evaluatePrice(symbolOrId, price, null);
    }

    private void evaluatePrice(String symbolOrId, String marketGroup, double price) {
        JSONObject hint = new JSONObject();
        try { hint.put("marketGroup", marketGroup); } catch (Exception ignored) {}
        evaluatePrice(symbolOrId, price, hint);
    }

    private void evaluatePrice(String symbolOrId, double price, JSONObject hint) {
        if (!Double.isFinite(price) || price <= 0) return;
        synchronized (alertsLock) {
            JSONArray stored = readAlerts();
            boolean changed = false;
            boolean refreshLastPrice = System.currentTimeMillis() - lastAlertStatePersistAt >= 3000L;
            List<JSONObject> toNotify = new ArrayList<>();
            for (int i = 0; i < stored.length(); i++) {
                JSONObject alert = stored.optJSONObject(i);
                if (alert == null || !alert.optBoolean("active", false)
                        || alert.optBoolean("triggered", false)) continue;
                if (!matchesAlert(alert, symbolOrId, hint)) continue;
                try {
                    long checkedAt = System.currentTimeMillis();
                    if (refreshLastPrice) {
                        alert.put("lastPrice", price);
                        alert.put("lastCheckedAt", checkedAt);
                        alert.remove("lastError");
                        changed = true;
                    }
                    double target = alert.optDouble("target", Double.NaN);
                    String direction = alert.optString("direction", "above");
                    boolean hit = direction.equals("above") ? price >= target : price <= target;
                    if (hit) {
                        long now = System.currentTimeMillis();
                        alert.put("active", false);
                        alert.put("triggered", true);
                        alert.put("triggeredAt", now);
                        alert.put("triggeredPrice", price);
                        toNotify.add(new JSONObject(alert.toString()));
                    }
                } catch (Exception ignored) {
                }
            }
            if (changed || !toNotify.isEmpty()) {
                lastAlertStatePersistAt = System.currentTimeMillis();
                getSharedPreferences(PREFS_NAME, MODE_PRIVATE).edit()
                        .putString(ALERTS_KEY, stored.toString()).apply();
            }
            for (JSONObject alert : toNotify) postPriceAlert(alert, price);
            if (!toNotify.isEmpty() && !hasActiveAlerts(stored.toString())) {
                mainHandler.postDelayed(this::stopSelf, 1500);
            }
        }
    }

    private boolean matchesAlert(JSONObject alert, String symbolOrId, JSONObject hint) {
        String id = alert.optString("symbol", "");
        String pair = alert.optString("pair", "");
        String provider = alert.optString("provider", "");
        String type = alert.optString("type", "");
        if (type.equals("forex")) {
            String expected = biQuoteSymbol(pair.isEmpty() ? id : pair);
            String incoming = biQuoteSymbol(symbolOrId);
            return !expected.isEmpty() && expected.equals(incoming);
        }
        if (provider.equals("binanceFutures") || id.startsWith("BINANCE-FUTURES:")) {
            String expected = pair.isEmpty() ? id.substring(id.indexOf(':') + 1) : pair;
            return (symbolOrId.equalsIgnoreCase(expected) || symbolOrId.equalsIgnoreCase(id))
                    && (hint == null || hint.optString("marketGroup", "binanceFutures").equals("binanceFutures"));
        }
        if (provider.equals("binanceSpot") || id.startsWith("BINANCE:")) {
            String expected = pair.isEmpty() ? id.substring(id.indexOf(':') + 1) : pair;
            return (symbolOrId.equalsIgnoreCase(expected) || symbolOrId.equalsIgnoreCase(id))
                    && (hint == null || hint.optString("marketGroup", "binanceSpot").equals("binanceSpot"));
        }
        if (symbolOrId.equalsIgnoreCase(id)) return true;
        return !pair.isEmpty() && symbolOrId.equalsIgnoreCase(pair);
    }

    private void postPriceAlert(JSONObject alert, double price) {
        NotificationManager manager = getSystemService(NotificationManager.class);
        if (manager == null) return;
        String ticker = alert.optString("ticker", alert.optString("symbol", "Piyasa"));
        boolean above = alert.optString("direction", "above").equals("above");
        int decimals = Math.max(0, Math.min(10, alert.optInt("decimals", 4)));
        String target = String.format(Locale.US, "%." + decimals + "f",
                alert.optDouble("target", 0));
        String current = String.format(Locale.US, "%." + decimals + "f", price);
        String message = ticker + (above ? " alarm seviyesinin üzerine çıktı" : " alarm seviyesinin altına düştü")
                + " · Alarm " + target + " · Fiyat " + current;

        Intent launch = new Intent(this, MainActivity.class);
        launch.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pending = PendingIntent.getActivity(this,
                Math.abs(alert.optString("id", ticker).hashCode()), launch, flags);

        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, PRICE_CHANNEL_ID)
                : new Notification.Builder(this);
        Notification notification = builder
                .setSmallIcon(android.R.drawable.ic_dialog_info)
                .setContentTitle("BYBORA · Fiyat Alarmı")
                .setContentText(message)
                .setStyle(new Notification.BigTextStyle().bigText(message))
                .setContentIntent(pending)
                .setAutoCancel(true)
                .setCategory(Notification.CATEGORY_ALARM)
                .setPriority(Notification.PRIORITY_MAX)
                .setDefaults(Notification.DEFAULT_SOUND | Notification.DEFAULT_VIBRATE)
                .build();
        int id = Math.abs(alert.optString("id", ticker).hashCode());
        manager.notify(id == 0 ? 28101 : id, notification);
    }

    private void createNotificationChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager manager = getSystemService(NotificationManager.class);
        if (manager == null) return;

        NotificationChannel status = new NotificationChannel(SERVICE_CHANNEL_ID,
                "BYBORA Arka Plan Alarm Takibi", NotificationManager.IMPORTANCE_LOW);
        status.setDescription("Etkin fiyat alarmları için arka plan veri bağlantısını gösterir.");
        status.setShowBadge(false);
        manager.createNotificationChannel(status);

        NotificationChannel alarm = new NotificationChannel(PRICE_CHANNEL_ID,
                "BYBORA Sesli Fiyat Alarmları", NotificationManager.IMPORTANCE_HIGH);
        alarm.setDescription("Fiyat seviyesi aşıldığında ses ve titreşimli bildirim gönderir.");
        alarm.enableVibration(true);
        alarm.setVibrationPattern(new long[]{0, 350, 150, 350});
        Uri sound = Settings.System.DEFAULT_NOTIFICATION_URI;
        AudioAttributes audio = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION_EVENT)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build();
        alarm.setSound(sound, audio);
        manager.createNotificationChannel(alarm);
    }

    private Notification buildServiceNotification(String text) {
        Intent launch = new Intent(this, MainActivity.class);
        launch.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pending = PendingIntent.getActivity(this, SERVICE_NOTIFICATION_ID, launch, flags);
        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, SERVICE_CHANNEL_ID)
                : new Notification.Builder(this);
        return builder
                .setSmallIcon(android.R.drawable.ic_dialog_info)
                .setContentTitle("BYBORA · Fiyat alarmları açık")
                .setContentText(text)
                .setContentIntent(pending)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setShowWhen(false)
                .build();
    }

    private void updateServiceNotification(String text) {
        NotificationManager manager = getSystemService(NotificationManager.class);
        if (manager != null) manager.notify(SERVICE_NOTIFICATION_ID, buildServiceNotification(text));
    }

    private static String biQuoteSymbol(String value) {
        if (value == null) return "";
        String compact = value.toUpperCase(Locale.US).replaceAll("[^A-Z]", "");
        return compact.length() >= 6 ? compact.substring(0, 6) : "";
    }

    private static boolean isSafeBinanceSymbol(String value) {
        return value != null && value.toUpperCase(Locale.US).matches("[A-Z0-9]{4,24}");
    }

    private static String joinSorted(Set<String> values) {
        List<String> sorted = new ArrayList<>(values);
        java.util.Collections.sort(sorted);
        return joinWithSeparator(sorted, ",");
    }

    private static String joinWithSeparator(List<String> values, String separator) {
        StringBuilder joined = new StringBuilder();
        for (String value : values) {
            if (joined.length() > 0) joined.append(separator);
            joined.append(value);
        }
        return joined.toString();
    }

    private void acquireCpuWakeLock() {
        if (cpuWakeLock != null && !cpuWakeLock.isHeld()) {
            try { cpuWakeLock.acquire(); } catch (Exception exception) {
                Log.w(TAG, "Could not acquire alert monitor wake lock", exception);
            }
        }
    }

    private void releaseCpuWakeLock() {
        if (cpuWakeLock != null && cpuWakeLock.isHeld()) {
            try { cpuWakeLock.release(); } catch (Exception ignored) {}
        }
    }

    private void closeSocket(WebSocket socket) {
        if (socket != null) {
            try { socket.close(1000, "alert subscriptions updated"); } catch (Exception ignored) {}
        }
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        super.onTaskRemoved(rootIntent);
        // Keep the user-started foreground monitor alive when the app task is swiped away.
    }

    @Override
    public void onDestroy() {
        monitorRunning = false;
        if (networkCallback != null && connectivityManager != null) {
            try { connectivityManager.unregisterNetworkCallback(networkCallback); } catch (Exception ignored) {}
            networkCallback = null;
        }
        stopBiQuoteConnection();
        closeSocket(binanceSpotSocket);
        closeSocket(binanceFuturesSocket);
        if (httpClient != null) {
            httpClient.dispatcher().executorService().shutdown();
            httpClient.connectionPool().evictAll();
        }
        if (worker != null) worker.shutdownNow();
        releaseCpuWakeLock();
        cpuWakeLock = null;
        super.onDestroy();
    }

    public static final class BiQuoteTick {
        public String symbol;
        public Double bid;
        public Double ask;
        public Double mid;
        public Double high;
        public Double low;
        public Double dayDiffPercent;
        public String timestamp;
    }
}
