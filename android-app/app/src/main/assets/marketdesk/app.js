(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const BINANCE = "https://data-api.binance.vision/api/v3";
  const BINANCE_SPOT_API_BASES = [
    "https://data-api.binance.vision/api/v3",
    "https://api.binance.com/api/v3",
    "https://api1.binance.com/api/v3",
    "https://api2.binance.com/api/v3",
    "https://api3.binance.com/api/v3"
  ];
  const BINANCE_FUTURES = "https://fapi.binance.com";
  const OKX = "https://www.okx.com";
  const STOCK_ANALYSIS = "https://stockanalysis.com/list/borsa-istanbul/";
  const YAHOO = "https://query1.finance.yahoo.com/v8/finance/chart";
  const ISTFIN = "https://api.istfin.com/v1";
  const ISTFIN_KEY = "bybora_istfin_key_v1";
  const TWELVE_DATA_KEY = "bybora_twelvedata_key_v1";
  const TWELVE_DATA_WS = "wss://ws.twelvedata.com/v1/quotes/price";
  const BIQUOTE_HUB = "https://biquote.io/hubs/tick";
  const BIQUOTE_SIGNALR_CDN = "https://cdnjs.cloudflare.com/ajax/libs/microsoft-signalr/8.0.0/signalr.min.js";
  const MACD_KEY = "bybora_macd_params_v1";
  const MACD_MIGRATION_KEY = "bybora_macd175_migrated_symbols_v1";
  const STUDY_MIGRATION_KEY = "bybora_study_catalog_migrated_v2";
  const OVERLAY_STUDY_MIGRATION_KEY = "bybora_sma_bb_default_migrated_v1";
  const STOCH_RSI_KEY = "bybora_stochrsi_params_v1";
  const STOCH_RSI_1433_MIGRATION_KEY = "bybora_stochrsi_1433_migrated_v1";
  const OVERLAY_PARAMS_KEY = "bybora_overlay_params_v1";
  const MA_SLOTS_KEY = "bybora_moving_average_slots_v1";
  const CHART_VIEWPORT_MIGRATION_KEY = "bybora_chart_viewport_2_4_2_v1";
  const MARKET_CATALOG_KEY = "bybora_market_catalogs_v3";
  const MARKET_CATALOG_TTL = 30 * 60 * 1000;
  const ALERTS_KEY = "bybora_price_alerts_v1";
  const WATCH_KEY = "bybora_watchlist_v3";
  const WATCH_ORDER_KEY = "bybora_watchlist_order_controls_v1";
  const WATCH_QUOTE_CACHE_KEY = "bybora_watch_quotes_v1";
  const WORKSPACES_KEY = "bybora_chart_workspaces_v1";
  const LAYOUT_KEY = "bybora_layouts_v3";
  const TROY_OUNCE_GRAMS = 31.1034768;

  const symbols = [
    {id:"BINANCE:BTCUSDT", ticker:"BTCUSDT", name:"Bitcoin / Tether", exchange:"BINANCE", type:"crypto", pair:"BTCUSDT", currency:"USDT", decimals:2},
    {id:"BINANCE:ETHUSDT", ticker:"ETHUSDT", name:"Ethereum / Tether", exchange:"BINANCE", type:"crypto", pair:"ETHUSDT", currency:"USDT", decimals:2},
    {id:"BINANCE:SOLUSDT", ticker:"SOLUSDT", name:"Solana / Tether", exchange:"BINANCE", type:"crypto", pair:"SOLUSDT", currency:"USDT", decimals:3},
    {id:"BINANCE:XRPUSDT", ticker:"XRPUSDT", name:"XRP / Tether", exchange:"BINANCE", type:"crypto", pair:"XRPUSDT", currency:"USDT", decimals:4},
    {id:"BINANCE:BNBUSDT", ticker:"BNBUSDT", name:"BNB / Tether", exchange:"BINANCE", type:"crypto", pair:"BNBUSDT", currency:"USDT", decimals:2},
    {id:"BINANCE:DOGEUSDT", ticker:"DOGEUSDT", name:"Dogecoin / Tether", exchange:"BINANCE", type:"crypto", pair:"DOGEUSDT", currency:"USDT", decimals:5},
    {id:"BINANCE:SKLUSDT",ticker:"SKLUSDT",name:"SKALE / Tether",exchange:"BINANCE SPOT",type:"crypto",provider:"binanceSpot",pair:"SKLUSDT",currency:"USDT",decimals:6},
    {id:"GOLD:GRAM_TRY", ticker:"GRAM ALTIN", name:"Gram Altın · PAXG/TRY referansı", exchange:"BINANCE", type:"gold", pair:"PAXGTRY", currency:"TRY", decimals:2},
    {id:"BIST:PETKM", ticker:"PETKM", name:"Petkim Petrokimya Holding", exchange:"BIST", type:"bist", pair:"PETKM", currency:"TRY", decimals:2},
    {id:"BIST:TRALT", ticker:"TRALT", name:"Türk Altın İşletmeleri", exchange:"BIST", type:"bist", pair:"TRALT", currency:"TRY", decimals:2},
    {id:"BIST:XU100", ticker:"XU100", name:"BIST 100", exchange:"BIST", type:"bist", pair:"XU100", currency:"TRY", decimals:2},
    {id:"BIST:XU030", ticker:"XU030", name:"BIST 30", exchange:"BIST", type:"bist", pair:"XU030", currency:"TRY", decimals:2},
    {id:"BIST:THYAO", ticker:"THYAO", name:"Türk Hava Yolları", exchange:"BIST", type:"bist", pair:"THYAO", currency:"TRY", decimals:2},
    {id:"BIST:ASELS", ticker:"ASELS", name:"Aselsan", exchange:"BIST", type:"bist", pair:"ASELS", currency:"TRY", decimals:2},
    {id:"BIST:TUPRS", ticker:"TUPRS", name:"Tüpraş", exchange:"BIST", type:"bist", pair:"TUPRS", currency:"TRY", decimals:2},
    {id:"BIST:EREGL", ticker:"EREGL", name:"Ereğli Demir Çelik", exchange:"BIST", type:"bist", pair:"EREGL", currency:"TRY", decimals:2},
    {id:"BIST:AKBNK", ticker:"AKBNK", name:"Akbank", exchange:"BIST", type:"bist", pair:"AKBNK", currency:"TRY", decimals:2},
    {id:"BIST:SISE", ticker:"SISE", name:"Şişecam", exchange:"BIST", type:"bist", pair:"SISE", currency:"TRY", decimals:2}
  ];


  const yahooMarketSymbols = [
    ["EURUSD=X","EURUSD","Euro / ABD Doları","USD","forex",5],
    ["GBPUSD=X","GBPUSD","İngiliz Sterlini / ABD Doları","USD","forex",5],
    ["USDJPY=X","USDJPY","ABD Doları / Japon Yeni","JPY","forex",3],
    ["USDCHF=X","USDCHF","ABD Doları / İsviçre Frangı","CHF","forex",5],
    ["USDCAD=X","USDCAD","ABD Doları / Kanada Doları","CAD","forex",5],
    ["AUDUSD=X","AUDUSD","Avustralya Doları / ABD Doları","USD","forex",5],
    ["NZDUSD=X","NZDUSD","Yeni Zelanda Doları / ABD Doları","USD","forex",5],
    ["USDTRY=X","USDTRY","ABD Doları / Türk Lirası","TRY","forex",4],
    ["EURTRY=X","EURTRY","Euro / Türk Lirası","TRY","forex",4],
    ["GBPTRY=X","GBPTRY","Sterlin / Türk Lirası","TRY","forex",4],
    ["CHFTRY=X","CHFTRY","İsviçre Frangı / Türk Lirası","TRY","forex",4],
    ["JPYTRY=X","JPYTRY","Japon Yeni / Türk Lirası","TRY","forex",5],
    ["EURJPY=X","EURJPY","Euro / Japon Yeni","JPY","forex",3],
    ["GBPJPY=X","GBPJPY","Sterlin / Japon Yeni","JPY","forex",3],
    ["EURGBP=X","EURGBP","Euro / Sterlin","GBP","forex",5],
    ["EURCHF=X","EURCHF","Euro / İsviçre Frangı","CHF","forex",5],
    ["EURCAD=X","EURCAD","Euro / Kanada Doları","CAD","forex",5],
    ["EURAUD=X","EURAUD","Euro / Avustralya Doları","AUD","forex",5],
    ["EURNZD=X","EURNZD","Euro / Yeni Zelanda Doları","NZD","forex",5],
    ["GBPCHF=X","GBPCHF","Sterlin / İsviçre Frangı","CHF","forex",5],
    ["GBPCAD=X","GBPCAD","Sterlin / Kanada Doları","CAD","forex",5],
    ["GBPAUD=X","GBPAUD","Sterlin / Avustralya Doları","AUD","forex",5],
    ["GBPNZD=X","GBPNZD","Sterlin / Yeni Zelanda Doları","NZD","forex",5],
    ["AUDJPY=X","AUDJPY","Avustralya Doları / Japon Yeni","JPY","forex",3],
    ["AUDCAD=X","AUDCAD","Avustralya Doları / Kanada Doları","CAD","forex",5],
    ["AUDCHF=X","AUDCHF","Avustralya Doları / İsviçre Frangı","CHF","forex",5],
    ["AUDNZD=X","AUDNZD","Avustralya Doları / Yeni Zelanda Doları","NZD","forex",5],
    ["CADJPY=X","CADJPY","Kanada Doları / Japon Yeni","JPY","forex",3],
    ["CADCHF=X","CADCHF","Kanada Doları / İsviçre Frangı","CHF","forex",5],
    ["CHFJPY=X","CHFJPY","İsviçre Frangı / Japon Yeni","JPY","forex",3],
    ["NZDJPY=X","NZDJPY","Yeni Zelanda Doları / Japon Yeni","JPY","forex",3],
    ["NZDCAD=X","NZDCAD","Yeni Zelanda Doları / Kanada Doları","CAD","forex",5],
    ["NZDCHF=X","NZDCHF","Yeni Zelanda Doları / İsviçre Frangı","CHF","forex",5],
    ["USDMXN=X","USDMXN","ABD Doları / Meksika Pesosu","MXN","forex",4],
    ["USDCNY=X","USDCNY","ABD Doları / Çin Yuanı","CNY","forex",4],
    ["USDINR=X","USDINR","ABD Doları / Hindistan Rupisi","INR","forex",4],
    ["USDBRL=X","USDBRL","ABD Doları / Brezilya Reali","BRL","forex",4],
    ["USDZAR=X","USDZAR","ABD Doları / Güney Afrika Randı","ZAR","forex",4],
    ["USDSEK=X","USDSEK","ABD Doları / İsveç Kronu","SEK","forex",4],
    ["USDNOK=X","USDNOK","ABD Doları / Norveç Kronu","NOK","forex",4],
    ["USDSGD=X","USDSGD","ABD Doları / Singapur Doları","SGD","forex",4],
    ["USDHKD=X","USDHKD","ABD Doları / Hong Kong Doları","HKD","forex",4],
    ["USDKRW=X","USDKRW","ABD Doları / Güney Kore Wonu","KRW","forex",2],
    ["USDDKK=X","USDDKK","ABD Doları / Danimarka Kronu","DKK","forex",4],
    ["USDPLN=X","USDPLN","ABD Doları / Polonya Zlotisi","PLN","forex",4],
    ["USDRUB=X","USDRUB","ABD Doları / Rus Rublesi","RUB","forex",4],
    ["USDCNH=X","USDCNH","ABD Doları / Offshore Yuan","CNH","forex",4],
    ["BZ=F","BRENT","Brent Ham Petrol Vadeli","USD","commodity",2],
    ["CL=F","WTI","WTI Ham Petrol Vadeli","USD","commodity",2],
    ["NG=F","NATGAS","Doğal Gaz Vadeli","USD","commodity",3],
    ["GC=F","GOLD","COMEX Altın Vadeli","USD","commodity",2],
    ["SI=F","SILVER","COMEX Gümüş Vadeli","USD","commodity",3],
    ["HG=F","COPPER","COMEX Bakır Vadeli","USD","commodity",3],
    ["PL=F","PLATINUM","Platin Vadeli","USD","commodity",2],
    ["PA=F","PALLADIUM","Paladyum Vadeli","USD","commodity",2],
    ["ALI=F","ALUMINUM","Alüminyum Vadeli","USD","commodity",2],
    ["HO=F","HEATINGOIL","Kalorifer Yakıtı Vadeli","USD","commodity",3],
    ["RB=F","GASOLINE","RBOB Benzin Vadeli","USD","commodity",3],
    ["ZC=F","CORN","Mısır Vadeli","USD","commodity",2],
    ["ZW=F","WHEAT","Buğday Vadeli","USD","commodity",2],
    ["ZS=F","SOYBEAN","Soya Fasulyesi Vadeli","USD","commodity",2],
    ["KC=F","COFFEE","Kahve Vadeli","USD","commodity",2],
    ["CC=F","COCOA","Kakao Vadeli","USD","commodity",2],
    ["SB=F","SUGAR","Şeker Vadeli","USD","commodity",3],
    ["CT=F","COTTON","Pamuk Vadeli","USD","commodity",3],
    ["LE=F","LIVE CATTLE","Canlı Sığır Vadeli","USD","commodity",2],
    ["HE=F","LEAN HOGS","Yağsız Domuz Eti Vadeli","USD","commodity",2]
  ].map(([pair,ticker,name,currency,type,decimals]) => ({
    id:"YAHOO:"+pair,ticker,name,exchange:type==="forex"?"FOREX":"FUTURES",
    type,provider:"yahoo",pair,currency,decimals,
    twelveDataSymbol:type==="forex"?pair.slice(0,6).replace(/^([A-Z]{3})([A-Z]{3})$/,"$1/$2"):undefined
  }));
  symbols.push(...yahooMarketSymbols);
  symbols.push({id:"YAHOO:BZF27.NYM",ticker:"BRENT-JAN27",name:"Brent Petrol · Ocak 2027 Vadeli (~94 USD referansı)",exchange:"NYMEX",type:"commodity",provider:"yahoo",pair:"BZF27.NYM",currency:"USD",decimals:2});
  const yahooIndexSymbols=[
    {id:"YAHOO:^IXIC",ticker:"NASDAQ",name:"NASDAQ Composite",exchange:"NASDAQ",type:"index",provider:"yahoo",pair:"^IXIC",currency:"USD",decimals:2,marketGroup:"usa"},
    {id:"YAHOO:^NDX",ticker:"NDX",name:"NASDAQ 100",exchange:"NASDAQ 100",type:"index",provider:"yahoo",pair:"^NDX",currency:"USD",decimals:2,marketGroup:"usa"},
    {id:"YAHOO:^GSPC",ticker:"SP500",name:"S&P 500",exchange:"S&P",type:"index",provider:"yahoo",pair:"^GSPC",currency:"USD",decimals:2,marketGroup:"usa"},
    {id:"YAHOO:^DJI",ticker:"DOW",name:"Dow Jones Industrial Average",exchange:"DOW JONES",type:"index",provider:"yahoo",pair:"^DJI",currency:"USD",decimals:2,marketGroup:"usa"},
    {id:"YAHOO:DX-Y.NYB",ticker:"DXY",name:"US Dollar Index (DXY)",exchange:"ICE",type:"index",provider:"yahoo",pair:"DX-Y.NYB",currency:"USD",decimals:2,marketGroup:"usa"},
    {id:"YAHOO:^N225",ticker:"NIKKEI",name:"Nikkei 225",exchange:"NIKKEI",type:"index",provider:"yahoo",pair:"^N225",currency:"JPY",decimals:0,marketGroup:"japan"},
    {id:"YAHOO:^TOPX",ticker:"TOPIX",name:"TOPIX",exchange:"TOKYO",type:"index",provider:"yahoo",pair:"^TOPX",currency:"JPY",decimals:2,marketGroup:"japan"},
    {id:"YAHOO:^GDAXI",ticker:"DAX",name:"DAX 40",exchange:"XETRA",type:"index",provider:"yahoo",pair:"^GDAXI",currency:"EUR",decimals:2,marketGroup:"germany"},
    {id:"YAHOO:^VIX",ticker:"VIX",name:"CBOE Volatilite Endeksi",exchange:"CBOE",type:"index",provider:"yahoo",pair:"^VIX",currency:"USD",decimals:2,marketGroup:"usa"},
    {id:"YAHOO:^TNX",ticker:"US10",name:"ABD 10 Yıllık Hazine Tahvil Getirisi",exchange:"CBOE",type:"index",provider:"yahoo",pair:"^TNX",currency:"USD",decimals:3,marketGroup:"usa-bonds"},
    {id:"YAHOO:^FVX",ticker:"US5",name:"ABD 5 Yıllık Hazine Tahvil Getirisi",exchange:"CBOE",type:"index",provider:"yahoo",pair:"^FVX",currency:"USD",decimals:3,marketGroup:"usa-bonds"}
  ];
  symbols.push(...yahooIndexSymbols);

  const globalStockSymbols=[
    {id:"YAHOO:AAPL",ticker:"AAPL",name:"Apple",exchange:"NASDAQ",type:"stock",provider:"yahoo",pair:"AAPL",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"AAPL"},
    {id:"YAHOO:MSFT",ticker:"MSFT",name:"Microsoft",exchange:"NASDAQ",type:"stock",provider:"yahoo",pair:"MSFT",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"MSFT"},
    {id:"YAHOO:NVDA",ticker:"NVDA",name:"NVIDIA",exchange:"NASDAQ",type:"stock",provider:"yahoo",pair:"NVDA",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"NVDA"},
    {id:"YAHOO:AMZN",ticker:"AMZN",name:"Amazon",exchange:"NASDAQ",type:"stock",provider:"yahoo",pair:"AMZN",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"AMZN"},
    {id:"YAHOO:GOOGL",ticker:"GOOGL",name:"Alphabet Class A",exchange:"NASDAQ",type:"stock",provider:"yahoo",pair:"GOOGL",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"GOOGL"},
    {id:"YAHOO:META",ticker:"META",name:"Meta Platforms",exchange:"NASDAQ",type:"stock",provider:"yahoo",pair:"META",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"META"},
    {id:"YAHOO:TSLA",ticker:"TSLA",name:"Tesla",exchange:"NASDAQ",type:"stock",provider:"yahoo",pair:"TSLA",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"TSLA"},
    {id:"YAHOO:AVGO",ticker:"AVGO",name:"Broadcom",exchange:"NASDAQ",type:"stock",provider:"yahoo",pair:"AVGO",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"AVGO"},
    {id:"YAHOO:AMD",ticker:"AMD",name:"Advanced Micro Devices",exchange:"NASDAQ",type:"stock",provider:"yahoo",pair:"AMD",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"AMD"},
    {id:"YAHOO:NFLX",ticker:"NFLX",name:"Netflix",exchange:"NASDAQ",type:"stock",provider:"yahoo",pair:"NFLX",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"NFLX"},
    {id:"YAHOO:PLTR",ticker:"PLTR",name:"Palantir",exchange:"NASDAQ",type:"stock",provider:"yahoo",pair:"PLTR",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"PLTR"},
    {id:"YAHOO:INTC",ticker:"INTC",name:"Intel",exchange:"NASDAQ",type:"stock",provider:"yahoo",pair:"INTC",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"INTC"},
    {id:"YAHOO:ORCL",ticker:"ORCL",name:"Oracle",exchange:"NYSE",type:"stock",provider:"yahoo",pair:"ORCL",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"ORCL"},
    {id:"YAHOO:IBM",ticker:"IBM",name:"IBM",exchange:"NYSE",type:"stock",provider:"yahoo",pair:"IBM",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"IBM"},
    {id:"YAHOO:JPM",ticker:"JPM",name:"JPMorgan Chase",exchange:"NYSE",type:"stock",provider:"yahoo",pair:"JPM",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"JPM"},
    {id:"YAHOO:KO",ticker:"KO",name:"Coca-Cola",exchange:"NYSE",type:"stock",provider:"yahoo",pair:"KO",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"KO"},
    {id:"YAHOO:XOM",ticker:"XOM",name:"Exxon Mobil",exchange:"NYSE",type:"stock",provider:"yahoo",pair:"XOM",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"XOM"},
    {id:"YAHOO:DIS",ticker:"DIS",name:"Walt Disney",exchange:"NYSE",type:"stock",provider:"yahoo",pair:"DIS",currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:"DIS"},
    {id:"YAHOO:7203.T",ticker:"7203",name:"Toyota Motor",exchange:"TSE",type:"stock",provider:"yahoo",pair:"7203.T",currency:"JPY",decimals:0,marketGroup:"japan"},
    {id:"YAHOO:6758.T",ticker:"6758",name:"Sony Group",exchange:"TSE",type:"stock",provider:"yahoo",pair:"6758.T",currency:"JPY",decimals:0,marketGroup:"japan"},
    {id:"YAHOO:9984.T",ticker:"9984",name:"SoftBank Group",exchange:"TSE",type:"stock",provider:"yahoo",pair:"9984.T",currency:"JPY",decimals:0,marketGroup:"japan"},
    {id:"YAHOO:8306.T",ticker:"8306",name:"Mitsubishi UFJ Financial",exchange:"TSE",type:"stock",provider:"yahoo",pair:"8306.T",currency:"JPY",decimals:0,marketGroup:"japan"},
    {id:"YAHOO:6501.T",ticker:"6501",name:"Hitachi",exchange:"TSE",type:"stock",provider:"yahoo",pair:"6501.T",currency:"JPY",decimals:0,marketGroup:"japan"},
    {id:"YAHOO:7974.T",ticker:"7974",name:"Nintendo",exchange:"TSE",type:"stock",provider:"yahoo",pair:"7974.T",currency:"JPY",decimals:0,marketGroup:"japan"},
    {id:"YAHOO:8035.T",ticker:"8035",name:"Tokyo Electron",exchange:"TSE",type:"stock",provider:"yahoo",pair:"8035.T",currency:"JPY",decimals:0,marketGroup:"japan"},
    {id:"YAHOO:9432.T",ticker:"9432",name:"NTT",exchange:"TSE",type:"stock",provider:"yahoo",pair:"9432.T",currency:"JPY",decimals:0,marketGroup:"japan"},
    {id:"YAHOO:SAP.DE",ticker:"SAP",name:"SAP SE",exchange:"XETRA",type:"stock",provider:"yahoo",pair:"SAP.DE",currency:"EUR",decimals:2,marketGroup:"germany"},
    {id:"YAHOO:SIE.DE",ticker:"SIE",name:"Siemens",exchange:"XETRA",type:"stock",provider:"yahoo",pair:"SIE.DE",currency:"EUR",decimals:2,marketGroup:"germany"},
    {id:"YAHOO:ALV.DE",ticker:"ALV",name:"Allianz",exchange:"XETRA",type:"stock",provider:"yahoo",pair:"ALV.DE",currency:"EUR",decimals:2,marketGroup:"germany"},
    {id:"YAHOO:DTE.DE",ticker:"DTE",name:"Deutsche Telekom",exchange:"XETRA",type:"stock",provider:"yahoo",pair:"DTE.DE",currency:"EUR",decimals:2,marketGroup:"germany"},
    {id:"YAHOO:BMW.DE",ticker:"BMW",name:"BMW",exchange:"XETRA",type:"stock",provider:"yahoo",pair:"BMW.DE",currency:"EUR",decimals:2,marketGroup:"germany"},
    {id:"YAHOO:MBG.DE",ticker:"MBG",name:"Mercedes-Benz Group",exchange:"XETRA",type:"stock",provider:"yahoo",pair:"MBG.DE",currency:"EUR",decimals:2,marketGroup:"germany"},
    {id:"YAHOO:BAS.DE",ticker:"BAS",name:"BASF",exchange:"XETRA",type:"stock",provider:"yahoo",pair:"BAS.DE",currency:"EUR",decimals:2,marketGroup:"germany"},
    {id:"YAHOO:ADS.DE",ticker:"ADS",name:"Adidas",exchange:"XETRA",type:"stock",provider:"yahoo",pair:"ADS.DE",currency:"EUR",decimals:2,marketGroup:"germany"},
    {id:"YAHOO:IFX.DE",ticker:"IFX",name:"Infineon",exchange:"XETRA",type:"stock",provider:"yahoo",pair:"IFX.DE",currency:"EUR",decimals:2,marketGroup:"germany"},
    {id:"YAHOO:DBK.DE",ticker:"DBK",name:"Deutsche Bank",exchange:"XETRA",type:"stock",provider:"yahoo",pair:"DBK.DE",currency:"EUR",decimals:2,marketGroup:"germany"}
  ];
  const additionalUsStockSymbols=[
    ["GOOG","Alphabet Class C","NASDAQ"],
    ["BRK-B","Berkshire Hathaway B","NYSE"],
    ["WMT","Walmart","NASDAQ"],
    ["LLY","Eli Lilly","NYSE"],
    ["MU","Micron Technology","NASDAQ"],
    ["V","Visa","NYSE"],
    ["MA","Mastercard","NYSE"],
    ["COST","Costco","NASDAQ"],
    ["HD","Home Depot","NYSE"],
    ["CRM","Salesforce","NYSE"],
    ["QCOM","Qualcomm","NASDAQ"],
    ["TSM","Taiwan Semiconductor ADR","NYSE"],
    ["ASML","ASML Holding ADR","NASDAQ"],
    ["AMAT","Applied Materials","NASDAQ"],
    ["LRCX","Lam Research","NASDAQ"],
    ["CSCO","Cisco Systems","NASDAQ"],
    ["BAC","Bank of America","NYSE"],
    ["GS","Goldman Sachs","NYSE"],
    ["COIN","Coinbase","NASDAQ"],
    ["PANW","Palo Alto Networks","NASDAQ"],
    ["CRWD","CrowdStrike","NASDAQ"],
    ["NOW","ServiceNow","NYSE"],
    ["GE","GE Aerospace","NYSE"],
    ["CAT","Caterpillar","NYSE"],
    ["ABBV","AbbVie","NYSE"],
    ["JNJ","Johnson & Johnson","NYSE"],
    ["UNH","UnitedHealth Group","NYSE"],
    ["PG","Procter & Gamble","NYSE"],
    ["CVX","Chevron","NYSE"],
    ["MCD","McDonald's","NYSE"],
    ["WFC","Wells Fargo","NYSE"]
  ].map(([ticker,name,exchange])=>({
    id:"YAHOO:"+ticker,ticker,name,exchange,type:"stock",provider:"yahoo",
    pair:ticker,currency:"USD",decimals:2,marketGroup:"usa",twelveDataSymbol:ticker
  }));
  globalStockSymbols.push(...additionalUsStockSymbols);
  symbols.push(...globalStockSymbols);

  // Expanded starter watchlist for the separate fastdesk2 app installation.
  // Existing user-curated lists are preserved; only the old five-item starter list migrates.
  const LEGACY_STARTER_WATCHLIST = [
    "BINANCE:BTCUSDT","GOLD:GRAM_TRY","BIST:PETKM","BIST:XU100","BINANCE:ETHUSDT"
  ];
  const DEFAULT_WATCHLIST = [
    "BINANCE:BTCUSDT",
    "BINANCE:ETHUSDT",
    "BINANCE:MITOUSDT",
    "BINANCE:SKLUSDT",
    "BINANCE-FUTURES:AKEUSDT",
    "GOLD:GRAM_TRY",
    "BIST:PETKM",
    "BIST:TRALT",
    "BIST:XU100",
    "BIST:XU030",
    "YAHOO:USDTRY=X",
    "YAHOO:EURTRY=X",
    "YAHOO:EURUSD=X",
    "YAHOO:BZ=F",
    "YAHOO:BZF27.NYM",
    "YAHOO:SI=F",
    "YAHOO:HG=F",
    "YAHOO:^IXIC",
    "YAHOO:^NDX",
    "YAHOO:^GSPC",
    "YAHOO:^VIX",
    "YAHOO:^TNX",
    "YAHOO:^FVX",
    "YAHOO:DX-Y.NYB",
    "YAHOO:^N225",
    "YAHOO:^GDAXI",
    "YAHOO:AAPL",
    "YAHOO:NVDA"
  ];

  const intervals = ["1m","5m","15m","30m","1h","4h","1d","1w","1M"];
  const intervalIstfin = {"1m":"1m","5m":"5m","15m":"15m","30m":"30m","1h":"1h","4h":"4h","1d":"1d","1w":"1w","1M":"1mo"};
  const intervalBinance = {"1m":"1m","5m":"5m","15m":"15m","30m":"30m","1h":"1h","4h":"4h","1d":"1d","1w":"1w","1M":"1M"};
  const studies = [
    {id:"BB",label:"Bollinger Bands",type:"overlay"},
    {id:"VWAP",label:"VWAP",type:"overlay"},
    {id:"STOCHRSI",label:"Stoch RSI",type:"lower"},
    {id:"MACD",label:"MACD 97 / 74 / 175",type:"lower"},
    {id:"STOCH",label:"Stochastic",type:"lower"}
  ];

  function loadMacdParams(){
    const defaults={fast:97,slow:74,signal:175};
    try{
      const value=JSON.parse(localStorage.getItem(MACD_KEY)||"null");
      const oldDefaults=!value||(Number(value.fast)===12&&Number(value.slow)===175&&Number(value.signal)===9);
      if(oldDefaults){localStorage.setItem(MACD_KEY,JSON.stringify(defaults));return defaults;}
      const bounded=(v,fallback)=>Math.max(1,Math.min(1000,Math.round(Number.isFinite(Number(v))?Number(v):fallback)));
      return {fast:bounded(value.fast,defaults.fast),slow:bounded(value.slow,defaults.slow),signal:bounded(value.signal,defaults.signal)};
    }catch{return defaults;}
  }
  let macdParams=loadMacdParams();

  function loadStochRsiParams(){
    const defaults={rsi:14,stoch:14,k:3,d:3};
    try{
      const migrated=localStorage.getItem(STOCH_RSI_1433_MIGRATION_KEY)==="1";
      if(!migrated){
        localStorage.setItem(STOCH_RSI_KEY,JSON.stringify(defaults));
        localStorage.setItem(STOCH_RSI_1433_MIGRATION_KEY,"1");
        return defaults;
      }
      const value=JSON.parse(localStorage.getItem(STOCH_RSI_KEY)||"null");
      if(!value){localStorage.setItem(STOCH_RSI_KEY,JSON.stringify(defaults));return defaults;}
      const bounded=(v,min,max,fallback)=>Math.max(min,Math.min(max,Math.round(Number.isFinite(Number(v))?Number(v):fallback)));
      return {rsi:bounded(value.rsi,2,500,defaults.rsi),stoch:bounded(value.stoch,2,500,defaults.stoch),k:bounded(value.k,1,200,defaults.k),d:bounded(value.d,1,500,defaults.d)};
    }catch{return defaults;}
  }
  let stochRsiParams=loadStochRsiParams();

  function loadOverlayParams(){
    const defaults={bb:20,deviation:2};
    try{
      const value=JSON.parse(localStorage.getItem(OVERLAY_PARAMS_KEY)||"null");
      if(!value)return defaults;
      return {bb:Math.max(2,Math.min(1000,Math.round(Number(value.bb)||defaults.bb))),deviation:Math.max(.1,Math.min(10,Number(value.deviation)||defaults.deviation))};
    }catch{return defaults;}
  }
  let overlayParams=loadOverlayParams();

  const MA_SLOT_COLORS=["#f0bd62","#6bb8ff","#c58cff","#45d6a0"];
  const DEFAULT_MA_SLOTS=[
    {enabled:true,type:"EMA",period:20},
    {enabled:true,type:"EMA",period:50},
    {enabled:true,type:"SMA",period:100},
    {enabled:true,type:"SMA",period:200}
  ];
  function normalizeMaSlots(value){
    return DEFAULT_MA_SLOTS.map((fallback,index)=>{
      const item=Array.isArray(value)?value[index]:null;
      const period=Number(item?.period);
      return {
        enabled:item?.enabled===undefined?fallback.enabled:Boolean(item.enabled),
        type:item?.type==="SMA"?"SMA":"EMA",
        period:Number.isFinite(period)?Math.max(2,Math.min(2000,Math.round(period))):fallback.period
      };
    });
  }
  function loadMaSlots(){
    try{return normalizeMaSlots(JSON.parse(localStorage.getItem(MA_SLOTS_KEY)||"null"));}
    catch{return normalizeMaSlots(null);}
  }
  let maSlots=loadMaSlots();
  function saveMaSlots(){
    try{localStorage.setItem(MA_SLOTS_KEY,JSON.stringify(maSlots));}catch{}
  }
  function renderMovingAverageControls(){
    maSlots.forEach((slot,index)=>{
      const n=index+1;
      const enabled=$("maSlot"+n+"Enabled"),type=$("maSlot"+n+"Type"),period=$("maSlot"+n+"Period");
      if(enabled)enabled.checked=slot.enabled;
      if(type)type.value=slot.type;
      if(period)period.value=slot.period;
    });
  }
  function applyMovingAverageParams(){
    const next=[];
    for(let index=0;index<4;index++){
      const n=index+1;
      const type=$("maSlot"+n+"Type")?.value;
      const period=Math.round(Number($("maSlot"+n+"Period")?.value));
      const enabled=Boolean($("maSlot"+n+"Enabled")?.checked);
      if(!["EMA","SMA"].includes(type)||!Number.isInteger(period)||period<2||period>2000){
        toast("Her hareketli ortalama EMA/SMA olmalı ve periyodu 2–2000 arasında olmalı.");
        return;
      }
      next.push({enabled,type,period});
    }
    maSlots=next;saveMaSlots();renderStudies();renderStudyChips();
    toast("Dört hareketli ortalama ayarı kaydedildi.");
  }

    let marketCatalogPromise=null,marketCatalogLoaded=false,marketCatalogLastLoadedAt=0,marketCatalogLastForcedRefreshAt=0,watchQuoteBusy=false,watchQuoteTimer=null,candleCountdownTimer=null,activeQuoteTimer=null,activeQuoteBusy=false;
  const twelveDataLiveQuotes=new Map();
  const twelveDataBaseQuotes=new Map();
  let twelveDataSocket=null,twelveDataReconnectTimer=null,twelveDataHeartbeatTimer=null;
  let twelveDataRetryDelay=1000,twelveDataWantedSymbols=[],twelveDataSubscriptionSignature="",twelveDataAuthFailed=false;
  const biQuoteLiveQuotes=new Map();
  let biQuoteConnection=null,biQuoteStartPromise=null,biQuoteSignalRPromise=null;
  let biQuoteConnected=false,biQuoteReconnectTimer=null,biQuoteRetryDelay=2000;
  let biQuoteWantedSymbols=[],biQuoteSubscribedSymbols=new Set();
  const BIQUOTE_ACTIVE_SNAPSHOT_MS=1000;
  let biQuoteSnapshotTimer=null,biQuoteSnapshotBusy=false,biQuoteSnapshotRequestedAt=0;

  let activeSymbol = "BINANCE:BTCUSDT";
  let activeInterval = "15m";
  let chartType = "candles";
  let activeStudies = loadStudies(activeSymbol);
  let watchlist = loadWatchlist();
  let layouts = loadLayouts();
  let chart = null;
  let candleSeries = null;
  let volumeSeries = null;
  let lineSeries = null;
  let overlaySeries = [];
  let lowerCharts = [];
  let syncingTimeScales = false;
  let bars = [];
  let stochRsiHistoryBars = [];
  let drawingLines = [];
  let drawingSeriesRuntime = [];
  let drawingMode = null;
  let firstDrawPoint = null;
  let quoteTimer = null;
  let refreshTimer = null;
  let toastTimer = null;
  let activeFilter = "all";
  let priceAlerts = loadPriceAlerts();
  let alertPollBusy = false;
  let alertPollTimer = null;
  let nativeBackgroundMonitoringActive=false;
  let nativeNetworkOnline=null;
  let networkRecoveryTimer=null,networkRecoveryBusy=false;
  let lastNetworkRecoveryAt=0;
  let nativeAlertRestoreTimer=null;
  let isLoading = false;
  let chartRequestId = 0;
  const marketDataCache = new Map();
  const CHART_DATA_CACHE_TTL_MS = 90 * 1000;
  const PERSISTENT_CHART_CACHE_PREFIX = "bybora_marketdesk_chart_cache_v1:";
  const PERSISTENT_CHART_CACHE_INDEX_KEY = "bybora_marketdesk_chart_cache_index_v1";
  const PERSISTENT_CHART_CACHE_MAX_ENTRIES = 8;
  const PERSISTENT_CHART_CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
  let symbolSearchTimer = null;
  let searchRequestId = 0;
  const binanceLiveQuotes = new Map();
  const watchQuoteCache = new Map();
  let watchQuoteCacheSaveTimer = null;
  let binanceMarketSocket = null;
  let binanceWantedStreams = new Set();
  let binanceActiveStreams = new Set();
  let binanceSocketReconnectTimer = null;
  let binanceSocketRotationTimer = null;
  let binanceSocketRetryDelay = 1000;
  let binanceSocketRequestId = 1;
  let binanceSocketLastMessageAt = 0;

  function instrument(id = activeSymbol) {
    return symbols.find(s => s.id === id) || null;
  }

  function ensureInstrument(id,remote=null){
    const existing=instrument(id);if(existing)return existing;
    if(id.startsWith("BINANCE-FUTURES:")){
      const pair=id.slice("BINANCE-FUTURES:".length).toUpperCase();if(!/^[A-Z0-9]{4,24}$/.test(pair))return null;
      const item={id,ticker:pair,name:remote?.name||pair.replace(/USDT$/," / USDT")+" Perpetual",exchange:"BINANCE PERP",type:"crypto",provider:"binanceFutures",pair,currency:"USDT",decimals:8};symbols.push(item);return item;
    }
    if(id.startsWith("OKX:")){
      const instId=id.slice(4).toUpperCase();if(!/^[A-Z0-9]+-[A-Z0-9]+(-SWAP)?$/.test(instId))return null;
      const parts=instId.split("-"),isSwap=instId.endsWith("-SWAP");
      const item={id,ticker:parts[0]+parts[1],name:remote?.name||parts[0]+"/"+parts[1]+(isSwap?" Perpetual":""),exchange:isSwap?"OKX PERP":"OKX SPOT",type:"crypto",provider:isSwap?"okxSwap":"okxSpot",pair:instId,currency:parts[1]||"USDT",decimals:8};symbols.push(item);return item;
    }
    if(id.startsWith("BINANCE:")){
      const pair=id.slice("BINANCE:".length).toUpperCase();if(!/^[A-Z0-9]{4,24}$/.test(pair))return null;
      const item={id,ticker:pair,name:remote?.name||pair.replace(/(USDT|USDC|BTC|ETH|TRY)$/," / $1"),exchange:"BINANCE SPOT",type:"crypto",provider:"binanceSpot",pair,currency:pair.endsWith("TRY")?"TRY":pair.endsWith("USDC")?"USDC":pair.endsWith("BTC")?"BTC":"USDT",decimals:remote?.pricePrecision||6};symbols.push(item);return item;
    }
    if(id.startsWith("YAHOO:")){
      const pair=id.slice("YAHOO:".length).toUpperCase();
      if(!/^[A-Z0-9.^_-]+(=X|=F|\.NYM)$/.test(pair))return null;
      const forex=pair.endsWith("=X"),raw=forex?pair.slice(0,-2):pair;
      const item={id,ticker:remote?.ticker||raw,name:remote?.name||(forex?raw.slice(0,3)+" / "+raw.slice(3):"Emtia · "+raw),exchange:forex?"FOREX":pair.endsWith(".NYM")?"NYMEX":"FUTURES",type:forex?"forex":"commodity",provider:"yahoo",pair,currency:forex?raw.slice(3):"USD",decimals:forex?(raw.endsWith("JPY")?3:raw.endsWith("TRY")?4:5):2,twelveDataSymbol:forex&&raw.length===6?raw.slice(0,3)+"/"+raw.slice(3):undefined};
      symbols.push(item);return item;
    }
    if(id.startsWith("BIST:")){
      const ticker=id.slice("BIST:".length).toUpperCase();if(!/^[A-Z0-9]{3,8}$/.test(ticker))return null;
      const item={id,ticker,name:remote?.name||ticker,exchange:"BIST",type:"bist",provider:"yahoo",pair:ticker,currency:"TRY",decimals:2};symbols.push(item);return item;
    }
    return null;
  }
  function registerMarketSymbols(items){
    for(const item of items){if(!item?.id)continue;const i=symbols.findIndex(s=>s.id===item.id);if(i>=0)symbols[i]={...symbols[i],...item};else symbols.push(item);}
  }

    function loadWatchlist() {
    const makeDefaults=()=>[...new Set(DEFAULT_WATCHLIST.filter(id=>!!ensureInstrument(id)))];
    try {
      const stored=JSON.parse(localStorage.getItem(WATCH_KEY) || "null");
      if (!Array.isArray(stored)) return makeDefaults();

      // 2.3.2's starter list was only five items. Expand that untouched starter
      // list on update, but never overwrite a list the user has personally edited.
      const isLegacyStarter=stored.length===LEGACY_STARTER_WATCHLIST.length &&
        LEGACY_STARTER_WATCHLIST.every((id,index)=>stored[index]===id);
      if(isLegacyStarter){
        const migrated=makeDefaults();
        try{localStorage.setItem(WATCH_KEY,JSON.stringify(migrated));}catch{}
        return migrated;
      }
      return [...new Set(stored.filter(id => !!ensureInstrument(id)))];
    } catch {
      return makeDefaults();
    }
  }

  function saveWatchlist() {
    try { localStorage.setItem(WATCH_KEY, JSON.stringify(watchlist)); } catch {}
  }

  function loadStudies(symbol){
    const defaults=["STOCHRSI","MACD","BB"];
    try{
      const storageKey="bybora_studies_"+symbol;
      const value=JSON.parse(localStorage.getItem(storageKey)||"null");
      let selected=Array.isArray(value)?[...new Set(value.map(id=>id==="RSI14"?"STOCHRSI":id).filter(id=>studies.some(s=>s.id===id)))]:defaults.slice();
      let migrated=[];try{migrated=JSON.parse(localStorage.getItem(STUDY_MIGRATION_KEY)||"[]");}catch{}
      if(!Array.isArray(migrated))migrated=[];
      if(!migrated.includes(symbol)){
        if(!selected.includes("MACD"))selected.push("MACD");
        if(!selected.includes("STOCHRSI"))selected.push("STOCHRSI");
        localStorage.setItem(storageKey,JSON.stringify(selected));
        migrated.push(symbol);localStorage.setItem(STUDY_MIGRATION_KEY,JSON.stringify(migrated));
      }
      let overlayMigrated=[];try{overlayMigrated=JSON.parse(localStorage.getItem(OVERLAY_STUDY_MIGRATION_KEY)||"[]");}catch{}
      if(!Array.isArray(overlayMigrated))overlayMigrated=[];
      if(!overlayMigrated.includes(symbol)){
        if(!selected.includes("BB"))selected.push("BB");
        localStorage.setItem(storageKey,JSON.stringify(selected));
        overlayMigrated.push(symbol);localStorage.setItem(OVERLAY_STUDY_MIGRATION_KEY,JSON.stringify(overlayMigrated));
      }
      return selected;
    }catch{return defaults.slice();}
  }

    function saveStudies() {
    try { localStorage.setItem("bybora_studies_" + activeSymbol, JSON.stringify(activeStudies)); } catch {}
  }

  function loadDrawings(symbol) {
    try {
      const v = JSON.parse(localStorage.getItem("bybora_drawings_" + symbol) || "[]");
      return Array.isArray(v) ? v : [];
    } catch { return []; }
  }

  function serializableDrawings() {
    return drawingLines.map(d => {
      const copy = {...d};
      delete copy._runtimeId;
      return copy;
    });
  }

  function saveDrawings() {
    try { localStorage.setItem("bybora_drawings_" + activeSymbol, JSON.stringify(serializableDrawings())); } catch {}
  }

  function activePriceSeries() {
    return candleSeries || lineSeries;
  }

  function clearDrawingRuntime() {
    for (const s of drawingSeriesRuntime) {
      try { if (chart) chart.removeSeries(s); } catch {}
    }
    drawingSeriesRuntime = [];
  }

  function loadLayouts() {
    try {
      const v = JSON.parse(localStorage.getItem(LAYOUT_KEY) || "[]");
      return Array.isArray(v) ? v.filter(x => x && x.name && x.symbol && Array.isArray(x.studies)).slice(0,40) : [];
    } catch { return []; }
  }

  function saveLayouts() {
    try { localStorage.setItem(LAYOUT_KEY, JSON.stringify(layouts)); } catch {}
  }

  function rangeStorageKey(symbol = activeSymbol, interval = activeInterval) {
    return "bybora_visible_range_" + symbol + "_" + interval;
  }

  function migrateChartViewportOnce(){
    try{
      if(localStorage.getItem(CHART_VIEWPORT_MIGRATION_KEY)==="1")return;
      const keys=[];
      for(let index=0;index<localStorage.length;index++){
        const key=localStorage.key(index);
        if(key&&key.startsWith("bybora_visible_range_"))keys.push(key);
      }
      keys.forEach(key=>localStorage.removeItem(key));
      localStorage.setItem(CHART_VIEWPORT_MIGRATION_KEY,"1");
    }catch{}
  }

  const DEFAULT_VISIBLE_CANDLES=100;
  function setDefaultChartViewport(targetChart,data,visibleBars=DEFAULT_VISIBLE_CANDLES){
    if(!targetChart||!Array.isArray(data)||!data.length)return false;
    const last=data.length-1;
    const from=Math.max(0,last-Math.min(data.length,visibleBars)+1);
    try{targetChart.timeScale().setVisibleLogicalRange({from,to:last});return true;}
    catch{return false;}
  }

  function readSavedRange(symbol = activeSymbol, interval = activeInterval) {
    try {
      const saved = JSON.parse(localStorage.getItem(rangeStorageKey(symbol, interval)) || "null");
      if (saved && Number.isFinite(saved.from) && Number.isFinite(saved.to) && saved.from < saved.to) return saved;
    } catch {}
    return null;
  }

  function readSavedTimeRange(symbol = activeSymbol, interval = activeInterval) {
    try {
      const saved=JSON.parse(localStorage.getItem(rangeStorageKey(symbol,interval))||"null");
      if(saved?.type==="time"&&Number.isFinite(saved.fromTime)&&Number.isFinite(saved.toTime)&&saved.fromTime<saved.toTime)
        return {from:saved.fromTime,to:saved.toTime};
    }catch{}
    return null;
  }

  function saveVisibleTimeRange(range) {
    if(!range||!Number.isFinite(Number(range.from))||!Number.isFinite(Number(range.to))||Number(range.from)>=Number(range.to))return;
    try{localStorage.setItem(rangeStorageKey(),JSON.stringify({type:"time",fromTime:Number(range.from),toTime:Number(range.to)}));}catch{}
  }

  function saveVisibleRange(range) {
    if(!range||!Number.isFinite(range.from)||!Number.isFinite(range.to)||range.from>=range.to)return;
    try{saveVisibleTimeRange(chart?.timeScale().getVisibleRange());}catch{}
  }

  function logicalRangeToTimeRange(range,data) {
    if(!range||!Number.isFinite(range.from)||!Number.isFinite(range.to)||!Array.isArray(data)||data.length<2)return null;
    const timeAt=index=>{
      const last=data.length-1;
      if(index<=0)return Number(data[0].time)+index*(Number(data[1].time)-Number(data[0].time));
      if(index>=last)return Number(data[last].time)+(index-last)*(Number(data[last].time)-Number(data[last-1].time));
      const left=Math.floor(index),fraction=index-left;
      return Number(data[left].time)+(Number(data[left+1].time)-Number(data[left].time))*fraction;
    };
    const from=timeAt(range.from),to=timeAt(range.to);
    return Number.isFinite(from)&&Number.isFinite(to)&&from<to?{from,to}:null;
  }

  function getIstfinKey() {
    try { return localStorage.getItem(ISTFIN_KEY) || ""; } catch { return ""; }
  }
  function getTwelveDataKey() {
    try { return localStorage.getItem(TWELVE_DATA_KEY) || ""; } catch { return ""; }
  }

  function setMessage(title, text, action = false) {
    $("chartMessageTitle").textContent = title;
    $("chartMessageText").textContent = text;
    const button=$("chartMessageAction");
    const mode=action==="retry"?"retry":action==="reload"?"reload":"settings";
    button.hidden = !action;
    button.dataset.action=mode;
    button.textContent=mode==="retry"?"YENİDEN DENE":mode==="reload"?"UYGULAMAYI YENİDEN YÜKLE":"VERİ BAĞLANTISINI AYARLA";
    const overlay=$("chartOverlay");
    overlay.classList.remove("transparent");
    overlay.classList.toggle("is-loading",title==="Grafik hazırlanıyor"||title==="Grafik motoru yükleniyor");
    overlay.hidden = false;
  }

  function hideMessage() {
    $("chartOverlay").classList.remove("is-loading");
    $("chartOverlay").hidden = true;
  }

  function withTimeout(promise,timeoutMs,message) {
    let timer;
    return Promise.race([
      Promise.resolve(promise),
      new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(message)),timeoutMs);})
    ]).finally(()=>clearTimeout(timer));
  }

  function persistentChartCacheStorageKey(cacheKey) {
    return PERSISTENT_CHART_CACHE_PREFIX + encodeURIComponent(cacheKey);
  }

  function readPersistentChartCache(cacheKey) {
    try {
      const entry = JSON.parse(localStorage.getItem(persistentChartCacheStorageKey(cacheKey)) || "null");
      if (!entry || !Number.isFinite(Number(entry.savedAt)) ||
          Date.now() - Number(entry.savedAt) > PERSISTENT_CHART_CACHE_MAX_AGE_MS ||
          !Array.isArray(entry.result?.bars) || !entry.result.bars.length) return null;
      return entry;
    } catch {
      return null;
    }
  }

  function writePersistentChartCache(cacheKey, result) {
    try {
      if (!Array.isArray(result?.bars) || !result.bars.length) return;
      const key = persistentChartCacheStorageKey(cacheKey);
      const entry = {
        savedAt: Date.now(),
        result: {
          bars: result.bars,
          stochWarmupBars: Array.isArray(result.stochWarmupBars) ? result.stochWarmupBars : [],
          quote: result.quote || null,
          source: result.source || "",
          delay: result.delay || ""
        }
      };
      localStorage.setItem(key, JSON.stringify(entry));
      let index = JSON.parse(localStorage.getItem(PERSISTENT_CHART_CACHE_INDEX_KEY) || "[]");
      if (!Array.isArray(index)) index = [];
      index = index.filter(value => value !== key);
      index.unshift(key);
      while (index.length > PERSISTENT_CHART_CACHE_MAX_ENTRIES) {
        const expiredKey = index.pop();
        try { localStorage.removeItem(expiredKey); } catch {}
      }
      localStorage.setItem(PERSISTENT_CHART_CACHE_INDEX_KEY, JSON.stringify(index));
    } catch {
      // If device storage is full or unavailable, chart loading continues from the network.
    }
  }

  function setStatus(text, level = "idle") {
    $("connectionText").textContent = text.toLocaleUpperCase("tr-TR");
    $("connectionLamp").className = "connection-lamp" + (level === "good" ? " good" : level === "warn" ? " warn" : "");
    $("chartStatusText").textContent = text.toLocaleUpperCase("tr-TR");
    $("chartLiveStatus").classList.toggle("ready", level === "good");
  }

  function toast(message) {
    const node = $("toast");
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove("show"), 2600);
  }

  function fmtPrice(value, decimals = 2) {
    if (!Number.isFinite(value)) return "—";
    return new Intl.NumberFormat("tr-TR", {minimumFractionDigits:decimals,maximumFractionDigits:decimals}).format(value);
  }

  function fmtCompact(value) {
    if (!Number.isFinite(value)) return "—";
    return new Intl.NumberFormat("tr-TR", {notation:"compact",maximumFractionDigits:2}).format(value);
  }

  function fmtTime(date = new Date()) {
    return new Intl.DateTimeFormat("tr-TR",{timeZone:"Europe/Istanbul",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(date) + " TRT";
  }

  function resolveSymbol(query){
    const q=String(query||"").trim().toLocaleLowerCase("tr-TR"),compact=q.toUpperCase().replace(/\s+/g,"");
    const direct=symbols.find(s=>s.id.toLocaleLowerCase("tr-TR")===q||s.ticker.toLocaleLowerCase("tr-TR")===q||s.name.toLocaleLowerCase("tr-TR")===q||s.pair?.toLocaleLowerCase("tr-TR")===q||s.twelveDataSymbol?.toLocaleLowerCase("tr-TR")===q);
    if(direct)return direct.id;
    const aliases={"petkim":"BIST:PETKM","petkm":"BIST:PETKM","gram altın":"GOLD:GRAM_TRY","gram altin":"GOLD:GRAM_TRY","xautryg":"GOLD:GRAM_TRY","paxgtry":"GOLD:GRAM_TRY","paxg/try":"GOLD:GRAM_TRY","gau/try":"GOLD:GRAM_TRY","xu100":"BIST:XU100","bist100":"BIST:XU100","bist 100":"BIST:XU100","bitcoin":"BINANCE:BTCUSDT","btc":"BINANCE:BTCUSDT","btc/usdt":"BINANCE:BTCUSDT","ethereum":"BINANCE:ETHUSDT","eth":"BINANCE:ETHUSDT"};
    const yahooAliases={
      "nasdaq":"YAHOO:^IXIC","nasdaq composite":"YAHOO:^IXIC","^ixic":"YAHOO:^IXIC",
      "nasdaq 100":"YAHOO:^NDX","ndx":"YAHOO:^NDX","^ndx":"YAHOO:^NDX",
      "dow":"YAHOO:^DJI","dow jones":"YAHOO:^DJI","^dji":"YAHOO:^DJI",
      "nikkei":"YAHOO:^N225","nikkei 225":"YAHOO:^N225","^n225":"YAHOO:^N225",
      "topix":"YAHOO:^TOPX","dax":"YAHOO:^GDAXI","dax 40":"YAHOO:^GDAXI","^gdaxi":"YAHOO:^GDAXI",
      "sp500":"YAHOO:^GSPC","s&p 500":"YAHOO:^GSPC","s p 500":"YAHOO:^GSPC","^gspc":"YAHOO:^GSPC",
      "dxy":"YAHOO:DX-Y.NYB","dollar index":"YAHOO:DX-Y.NYB","us dollar index":"YAHOO:DX-Y.NYB",
      "vix":"YAHOO:^VIX","^vix":"YAHOO:^VIX","volatility index":"YAHOO:^VIX","volatilite endeksi":"YAHOO:^VIX",
      "us10":"YAHOO:^TNX","us10y":"YAHOO:^TNX","10y":"YAHOO:^TNX","10 year":"YAHOO:^TNX","abd 10 yillik":"YAHOO:^TNX",
      "us5":"YAHOO:^FVX","us5y":"YAHOO:^FVX","5y":"YAHOO:^FVX","5 year":"YAHOO:^FVX","abd 5 yillik":"YAHOO:^FVX",
      "brent":"YAHOO:BZ=F","brent petrol":"YAHOO:BZ=F","uk oil":"YAHOO:BZ=F","ukoil":"YAHOO:BZ=F",
      "wti":"YAHOO:CL=F","crude oil":"YAHOO:CL=F","us oil":"YAHOO:CL=F","usoil":"YAHOO:CL=F",
      "silver":"YAHOO:SI=F","gümüş":"YAHOO:SI=F","gumus":"YAHOO:SI=F","xagusd":"YAHOO:SI=F",
      "xauusd":"YAHOO:GC=F","ons altın":"YAHOO:GC=F","gold":"YAHOO:GC=F",
      "copper":"YAHOO:HG=F","bakır":"YAHOO:HG=F","bakir":"YAHOO:HG=F","xcuusd":"YAHOO:HG=F",
      "gold futures":"YAHOO:GC=F","ons altın":"YAHOO:GC=F","platinum":"YAHOO:PL=F","platin":"YAHOO:PL=F",
      "palladium":"YAHOO:PA=F","paladyum":"YAHOO:PA=F","natural gas":"YAHOO:NG=F","doğal gaz":"YAHOO:NG=F","dogal gaz":"YAHOO:NG=F",
      "usdtry":"YAHOO:USDTRY=X","usd/try":"YAHOO:USDTRY=X","eurtry":"YAHOO:EURTRY=X","eur/try":"YAHOO:EURTRY=X",
      "gbptry":"YAHOO:GBPTRY=X","gbp/try":"YAHOO:GBPTRY=X","eurusd":"YAHOO:EURUSD=X","eur/usd":"YAHOO:EURUSD=X"
    };
    yahooAliases["brent jan27"]="YAHOO:BZF27.NYM";yahooAliases["brent 94"]="YAHOO:BZF27.NYM";yahooAliases["brent petrol 94"]="YAHOO:BZF27.NYM";
    if(yahooAliases[q])return yahooAliases[q];
    const match=symbols.find(s=>s.ticker.toUpperCase()===compact||s.pair?.toUpperCase()===compact);
    if(match)return match.id;
    if(/^BIST:[A-Z0-9]{3,8}$/.test(compact)||/^BINANCE:[A-Z0-9]{4,24}$/.test(compact)||/^BINANCE-FUTURES:[A-Z0-9]{4,24}$/.test(compact)||/^OKX:[A-Z0-9]+-[A-Z0-9]+(-SWAP)?$/.test(compact))return compact;
    if(/^[A-Z0-9.^_-]+(=X|=F)$/.test(compact)){const id="YAHOO:"+compact;return ensureInstrument(id)?id:null;}
    const forexCompact=compact.replace("/","");
    if(/^[A-Z]{6}$/.test(forexCompact)){
      const currencies=new Set(["USD","EUR","GBP","JPY","CHF","CAD","AUD","NZD","TRY","CNY","CNH","HKD","SGD","SEK","NOK","DKK","PLN","MXN","ZAR","INR","KRW","BRL","RUB","THB"]);
      if(currencies.has(forexCompact.slice(0,3))&&currencies.has(forexCompact.slice(3))){const id="YAHOO:"+forexCompact+"=X";return ensureInstrument(id)?id:null;}
    }
    if(compact==="AKEUSDT")return "BINANCE-FUTURES:AKEUSDT";
    if(compact==="MITOUSDT")return "BINANCE:MITOUSDT";
    if(/^[A-Z0-9]{2,18}USDT$/.test(compact)){const known=symbols.find(s=>s.type==="crypto"&&(s.ticker.toUpperCase()===compact||String(s.pair||"").toUpperCase()===compact));return known?.id||null;}
    if(/^[A-Z0-9]{3,8}$/.test(compact))return "BIST:"+compact;
    return null;
  }

  async function fetchBinanceSpotCatalog(){
    const response=await fetch(BINANCE+"/exchangeInfo?permissions=SPOT",{cache:"no-store"});if(!response.ok)throw new Error("Binance spot sembol kataloğu alınamadı.");
    const body=await response.json();
    return (body.symbols||[]).filter(s=>s.status==="TRADING"&&s.symbol).map(s=>({id:"BINANCE:"+s.symbol,ticker:s.symbol,name:(s.baseAsset||"")+"/"+(s.quoteAsset||"")+" · Spot",exchange:"BINANCE SPOT",type:"crypto",provider:"binanceSpot",pair:s.symbol,currency:s.quoteAsset||"USDT",decimals:Number(s.quotePrecision)||8,baseAsset:s.baseAsset,quoteAsset:s.quoteAsset}));
  }
  async function fetchBinanceFuturesCatalog(){
    const response=await fetch(BINANCE_FUTURES+"/fapi/v1/exchangeInfo",{cache:"no-store"});if(!response.ok)throw new Error("Binance vadeli sembol kataloğu alınamadı.");
    const body=await response.json();
    return (body.symbols||[]).filter(s=>s.status==="TRADING"&&s.contractType==="PERPETUAL"&&s.symbol).map(s=>({id:"BINANCE-FUTURES:"+s.symbol,ticker:s.symbol,name:(s.baseAsset||"")+"/"+(s.quoteAsset||"USDT")+" · Perpetual",exchange:"BINANCE PERP",type:"crypto",provider:"binanceFutures",pair:s.symbol,currency:s.quoteAsset||"USDT",decimals:Number(s.pricePrecision)||8,baseAsset:s.baseAsset,quoteAsset:s.quoteAsset}));
  }
  async function fetchOkxCatalog(instType){
    const url=new URL(OKX+"/api/v5/public/instruments");url.searchParams.set("instType",instType);
    const response=await fetch(url.toString(),{cache:"no-store"});if(!response.ok)throw new Error("OKX "+instType+" kataloğu alınamadı.");
    const body=await response.json();if(body.code!=="0")throw new Error(body.msg||"OKX sembol listesi alınamadı.");
    return (body.data||[]).filter(s=>s.state==="live"&&s.instId).map(s=>{
      const swap=instType==="SWAP",quote=s.quoteCcy||s.settleCcy||"",base=s.baseCcy||s.instId.split("-")[0];
      return {id:"OKX:"+s.instId,ticker:base+quote,name:base+"/"+quote+(swap?" · Perpetual":" · Spot"),exchange:swap?"OKX PERP":"OKX SPOT",type:"crypto",provider:swap?"okxSwap":"okxSpot",pair:s.instId,currency:quote,decimals:8,baseAsset:base,quoteAsset:quote};
    });
  }
  async function fetchBistCatalog(){
    const response=await fetch(STOCK_ANALYSIS,{cache:"no-store",headers:{Accept:"text/html,application/xhtml+xml"}});
    if(!response.ok)throw new Error("BIST sembol kataloğu alınamadı.");
    const markup=await response.text(),doc=new DOMParser().parseFromString(markup,"text/html"),found=new Map();
    for(const row of Array.from(doc.querySelectorAll("table tbody tr"))){
      const cells=Array.from(row.querySelectorAll("td")),links=Array.from(row.querySelectorAll("a"));
      const symbolLink=links.find(a=>/^[A-Z0-9]{3,8}$/.test((a.textContent||"").trim().toUpperCase()));
      const ticker=(symbolLink?.textContent||cells[1]?.textContent||"").trim().toUpperCase();
      if(!/^[A-Z0-9]{3,8}$/.test(ticker))continue;
      found.set(ticker,{id:"BIST:"+ticker,ticker,name:(cells[2]?.textContent||ticker).trim(),exchange:"BIST",type:"bist",provider:"yahoo",pair:ticker,currency:"TRY",decimals:2});
    }
    if(!found.size)throw new Error("BIST sembol tablosu çözümlenemedi.");return [...found.values()];
  }
  function cacheCatalogs(items){
    try{localStorage.setItem(MARKET_CATALOG_KEY,JSON.stringify({updatedAt:Date.now(),items:items.map(s=>({id:s.id,ticker:s.ticker,name:s.name,exchange:s.exchange,type:s.type,provider:s.provider,pair:s.pair,currency:s.currency,decimals:s.decimals,baseAsset:s.baseAsset,quoteAsset:s.quoteAsset}))}));}catch{}
  }
  async function loadMarketCatalogs(forceRefresh=false){
    if(marketCatalogPromise)return marketCatalogPromise;
    if(marketCatalogLoaded&&!forceRefresh&&Date.now()-marketCatalogLastLoadedAt<MARKET_CATALOG_TTL)return;
    marketCatalogPromise=(async()=>{
      let cache=null;try{cache=JSON.parse(localStorage.getItem(MARKET_CATALOG_KEY)||"null");}catch{}
      if(Array.isArray(cache?.items)&&cache.items.length)registerMarketSymbols(cache.items);
      if(!forceRefresh&&cache?.updatedAt&&Date.now()-cache.updatedAt<MARKET_CATALOG_TTL){
        marketCatalogLoaded=true;marketCatalogLastLoadedAt=cache.updatedAt;return;
      }
      const results=await Promise.allSettled([fetchBinanceSpotCatalog(),fetchBinanceFuturesCatalog(),fetchOkxCatalog("SPOT"),fetchOkxCatalog("SWAP"),fetchBistCatalog()]);
      const items=[];results.forEach(r=>{if(r.status==="fulfilled")items.push(...r.value);});
      if(items.length){registerMarketSymbols(items);cacheCatalogs(symbols.filter(s=>s.provider||s.type==="bist"));}
      marketCatalogLoaded=items.length>0||Array.isArray(cache?.items);
      marketCatalogLastLoadedAt=Date.now();
    })().finally(()=>{marketCatalogPromise=null;});return marketCatalogPromise;
  }
  function symbolMatches(s,q){return (s.ticker+" "+s.name+" "+s.id+" "+(s.pair||"")+" "+(s.twelveDataSymbol||"")).toLocaleLowerCase("tr-TR").includes(q);}
  

    const CHART_DISPLAY_TIME_ZONE = "Europe/Istanbul";
  const chartAxisHourFormatter = new Intl.DateTimeFormat("tr-TR",{
    timeZone:CHART_DISPLAY_TIME_ZONE,hour:"2-digit",minute:"2-digit",hourCycle:"h23"
  });
  const chartAxisDateFormatter = new Intl.DateTimeFormat("tr-TR",{
    timeZone:CHART_DISPLAY_TIME_ZONE,day:"2-digit",month:"short"
  });
  const chartAxisMonthFormatter = new Intl.DateTimeFormat("tr-TR",{
    timeZone:CHART_DISPLAY_TIME_ZONE,month:"short"
  });
  const chartAxisYearFormatter = new Intl.DateTimeFormat("tr-TR",{
    timeZone:CHART_DISPLAY_TIME_ZONE,year:"numeric"
  });
  const chartCrosshairDateFormatter = new Intl.DateTimeFormat("tr-TR",{
    timeZone:CHART_DISPLAY_TIME_ZONE,day:"2-digit",month:"short",year:"numeric",
    hour:"2-digit",minute:"2-digit",hourCycle:"h23"
  });
  function chartTimeAsDate(time){
    if(typeof time==="number"&&Number.isFinite(time))return new Date(time*1000);
    if(typeof time==="string"){
      const parts=time.split("-").map(Number);
      if(parts.length===3&&parts.every(Number.isInteger)&&parts[0]>0&&parts[1]>=1&&parts[1]<=12&&parts[2]>=1&&parts[2]<=31){
        return new Date(Date.UTC(parts[0],parts[1]-1,parts[2],12));
      }
    }
    if(time&&typeof time==="object"&&Number.isInteger(time.year)&&Number.isInteger(time.month)&&Number.isInteger(time.day)){
      return new Date(Date.UTC(time.year,time.month-1,time.day,12));
    }
    return null;
  }
  function chartTimeAxisTickFormatter(time,tickMarkType){
    const date=chartTimeAsDate(time);
    if(!date||!Number.isFinite(date.getTime()))return "";
    const kinds=window.LightweightCharts?.TickMarkType;
    if(kinds&&tickMarkType===kinds.Year)return chartAxisYearFormatter.format(date);
    if(kinds&&tickMarkType===kinds.Month)return chartAxisMonthFormatter.format(date).replaceAll(".","");
    if(kinds&&tickMarkType===kinds.DayOfMonth)return chartAxisDateFormatter.format(date).replaceAll(".","");
    return chartAxisHourFormatter.format(date);
  }
  function chartCrosshairTimeFormatter(time){
    const date=chartTimeAsDate(time);
    return date&&Number.isFinite(date.getTime())?chartCrosshairDateFormatter.format(date)+" TSİ":"";
  }

  function createChartIfNeeded() {
    if (chart) return true;
    if (!window.LightweightCharts) return false;
    const L = window.LightweightCharts;
    const host = $("priceChart");
    const compactViewport = window.matchMedia("(max-width:760px)").matches;
    chart = L.createChart(host, {
      autoSize: true,
      layout: {
        background: {type:L.ColorType.Solid,color:"#070a0f"},
        textColor:"#91a3ba",
        fontFamily:"DM Sans, sans-serif",
        fontSize:compactViewport?8:10
      },
      grid: {
        vertLines:{color:"rgba(132,157,188,.065)"},
        horzLines:{color:"rgba(132,157,188,.085)"}
      },
      crosshair: {
        mode:L.CrosshairMode.Normal,
        vertLine:{color:"rgba(113,177,221,.38)",width:1,style:L.LineStyle.Dashed,labelBackgroundColor:"#25435f"},
        horzLine:{color:"rgba(113,177,221,.38)",width:1,style:L.LineStyle.Dashed,labelBackgroundColor:"#25435f"}
      },
      rightPriceScale:{borderColor:"rgba(145,170,199,.18)",autoScale:true,minimumWidth:compactViewport?54:66,scaleMargins:{top:.02,bottom:.03}},
      timeScale:{
        borderColor:"rgba(145,170,199,.18)",timeVisible:true,secondsVisible:false,
        rightOffset:0,barSpacing:11,minBarSpacing:.5,fixLeftEdge:false,fixRightEdge:false,
        tickMarkFormatter:chartTimeAxisTickFormatter
      },
      localization:{locale:"tr-TR",timeFormatter:chartCrosshairTimeFormatter}
    });
    chart.timeScale().subscribeVisibleLogicalRangeChange(range => {
      if (!range) return;
      syncRawChartRanges(chart,range);
      if (!isLoading) saveVisibleRange(range);
      updateMarketRangeLevels();
    });
    chart.subscribeClick(onChartClick);
    $("chartOverlay").hidden = true;
    return true;
  }

  // All lower studies share the exact candle timestamps of the main chart.
  // No synthetic lead-in candles or logical-index offsets: this prevents
  // MACD/Stoch RSI from starting a few candles to the left or right.
  function syncRawChartRanges(source,range){
    if(!range||syncingTimeScales)return;
    syncingTimeScales=true;
    try{
      [chart,...lowerCharts].filter(target=>target&&target!==source).forEach(target=>{
        try{target.timeScale().setVisibleLogicalRange({from:range.from,to:range.to});}catch{}
      });
    }finally{syncingTimeScales=false;}
  }
  function alignStudyToMainCandles(points,fallback=50){
    if(!bars.length)return [];
    const byTime=new Map((Array.isArray(points)?points:[]).map(point=>[Number(point.time),point]));
    const fallbackPoint=typeof fallback==="object"&&fallback!==null?fallback:{value:fallback};
    return bars.map(bar=>{
      const point=byTime.get(Number(bar.time));
      if(point&&Number.isFinite(Number(point.value)))return {...point,time:bar.time,value:Number(point.value)};
      return {...fallbackPoint,time:bar.time};
    });
  }

  function mapBinanceInterval(interval) {
    return intervalBinance[interval] || "15m";
  }

  function mapIstfinInterval(interval) {
    return intervalIstfin[interval] || "15m";
  }

  async function fetchBinanceBars(pair, interval, options = {}) {
    const controllers = [];
    const launchTimers = [];
    let cancelled = false;
    const requestFrom = async base => {
      const controller = new AbortController();
      controllers.push(controller);
      const timeout = setTimeout(() => controller.abort(), 7500);
      try {
        const url = new URL(base + "/klines");
        url.searchParams.set("symbol", pair);
        url.searchParams.set("interval", mapBinanceInterval(interval));
        const requestedLimit = Number(options.limit);
        url.searchParams.set("limit", String(Number.isFinite(requestedLimit)
          ? Math.max(1, Math.min(1000, Math.round(requestedLimit))) : 1000));
        if (options.endTime !== undefined && options.endTime !== null && Number.isFinite(Number(options.endTime))) {
          url.searchParams.set("endTime", String(Math.trunc(Number(options.endTime))));
        }
        const response = await fetch(url.toString(), {cache:"no-store",signal:controller.signal});
        if (!response.ok) throw new Error(base + " HTTP " + response.status);
        const raw = await response.json();
        if (!Array.isArray(raw) || !raw.length) throw new Error(base + " boş mum verisi döndürdü.");
        const rows = raw.map(row => ({
          time:Math.floor(Number(row[0])/1000),
          open:Number(row[1]),high:Number(row[2]),low:Number(row[3]),close:Number(row[4]),
          volume:Number(row[5])||0
        })).filter(row => Number.isFinite(row.time) && Number.isFinite(row.close));
        if (!rows.length) throw new Error(base + " geçerli mum verisi döndürmedi.");
        return rows;
      } catch (error) {
        if (controller.signal.aborted) throw new Error(base + " bağlantı zaman aşımına uğradı.");
        throw error;
      } finally {
        clearTimeout(timeout);
      }
    };

    const attempts = BINANCE_SPOT_API_BASES.map((base,index) => new Promise((resolve,reject) => {
      const timer = setTimeout(() => {
        if (cancelled) return;
        requestFrom(base).then(resolve,reject);
      }, index * 180);
      launchTimers.push(timer);
    }));
    try {
      return await Promise.any(attempts);
    } catch (error) {
      const details = Array.isArray(error?.errors)
        ? error.errors.map(entry => entry?.message).filter(Boolean).slice(0,3).join(" · ")
        : error?.message;
      throw new Error("Binance mum verisi alternatif sunuculardan alınamadı. " + (details || "İnternet bağlantısını kontrol et."));
    } finally {
      cancelled = true;
      launchTimers.forEach(clearTimeout);
      controllers.forEach(controller => {
        try { controller.abort(); } catch {}
      });
    }
  }

  async function fetchBinanceFuturesBars(pair,interval){
    const url=new URL(BINANCE_FUTURES+"/fapi/v1/klines");url.searchParams.set("symbol",pair);url.searchParams.set("interval",mapBinanceInterval(interval));url.searchParams.set("limit","1000");
    const response=await fetch(url.toString(),{cache:"no-store"});if(!response.ok)throw new Error("Binance vadeli mum verisi alınamadı ("+response.status+").");
    const raw=await response.json();if(!Array.isArray(raw)||!raw.length)throw new Error(pair+" vadeli kontratı için mum bulunamadı.");
    return raw.map(row=>({time:Math.floor(Number(row[0])/1000),open:Number(row[1]),high:Number(row[2]),low:Number(row[3]),close:Number(row[4]),volume:Number(row[5])||0}));
  }
  function mapOkxInterval(interval){return {"1m":"1m","5m":"5m","15m":"15m","30m":"30m","1h":"1H","4h":"4H","1d":"1D","1w":"1W","1M":"1M"}[interval]||"15m";}
  async function fetchOkxBars(instId,interval){
    const byTime=new Map();let after=null;
    for(let page=0;page<4;page++){
      const url=new URL(OKX+"/api/v5/market/candles");url.searchParams.set("instId",instId);url.searchParams.set("bar",mapOkxInterval(interval));url.searchParams.set("limit","300");
      if(after)url.searchParams.set("after",after);
      const response=await fetch(url.toString(),{cache:"no-store"});if(!response.ok)throw new Error("OKX mum verisi alınamadı ("+response.status+").");
      const body=await response.json();if(body.code!=="0")throw new Error(body.msg||"OKX mum verisi bulunamadı.");
      const raw=Array.isArray(body.data)?body.data:[];if(!raw.length)break;
      raw.forEach(row=>{
        const point={time:Math.floor(Number(row[0])/1000),open:Number(row[1]),high:Number(row[2]),low:Number(row[3]),close:Number(row[4]),volume:Number(row[5])||0};
        if(Number.isFinite(point.time)&&Number.isFinite(point.close))byTime.set(point.time,point);
      });
      const oldest=Math.min(...raw.map(row=>Number(row[0])).filter(Number.isFinite));
      if(raw.length<300||!Number.isFinite(oldest))break;
      const next=String(Math.trunc(oldest));if(next===after)break;after=next;
    }
    const rows=[...byTime.values()].sort((a,b)=>a.time-b.time);
    if(!rows.length)throw new Error(instId+" için OKX mum verisi bulunamadı.");return rows.slice(-1200);
  }

  async function fetchIstfinBars(symbol, interval) {
    const key = getIstfinKey();
    if (!key) {
      const error = new Error("BIST_API_KEY_REQUIRED");
      error.code = "BIST_API_KEY_REQUIRED";
      throw error;
    }
    const url = new URL(ISTFIN + "/bars/" + encodeURIComponent(symbol));
    url.searchParams.set("interval", mapIstfinInterval(interval));
    url.searchParams.set("limit", "1500");
    const response = await fetch(url.toString(), {
      cache:"no-store",
      headers:{Authorization:"Bearer " + key,Accept:"application/json"}
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = body?.error?.message || body?.message || "BIST veri sağlayıcısı yanıt vermedi (" + response.status + ").";
      const error = new Error(message);
      error.status = response.status;
      throw error;
    }
    const data = body.data || [];
    if (!Array.isArray(data) || !data.length) throw new Error("Bu BIST sembolü için seçili zaman diliminde mum bulunamadı.");
    return data.map(row => ({
      time:Number(row.t),
      open:Number(row.o),high:Number(row.h),low:Number(row.l),close:Number(row.c),
      volume:Number(row.v)||0
    })).filter(x => Number.isFinite(x.time) && Number.isFinite(x.close)).sort((a,b)=>a.time-b.time);
  }


  function yahooRequestConfig(interval) {
    const config={
      "1m":{source:"1m",range:"5d"},"5m":{source:"5m",range:"30d"},
      "15m":{source:"15m",range:"60d"},"30m":{source:"15m",range:"60d",bucket:1800},
      "1h":{source:"60m",range:"730d"},"4h":{source:"60m",range:"730d",bucket:14400},
      "1d":{source:"1d",range:"5y"},"1w":{source:"1wk",range:"10y"},"1M":{source:"1mo",range:"max"}
    };
    return config[interval]||config["15m"];
  }
  function aggregateYahooBars(rows,seconds){
    const groups=new Map();
    for(const row of rows){
      const shifted=row.time+3*3600;
      const start=Math.floor(shifted/seconds)*seconds-3*3600;
      const existing=groups.get(start);
      if(!existing)groups.set(start,{...row,time:start});
      else{existing.high=Math.max(existing.high,row.high);existing.low=Math.min(existing.low,row.low);existing.close=row.close;existing.volume+=row.volume||0;}
    }
    return [...groups.values()].sort((a,b)=>a.time-b.time);
  }
  async function fetchYahooBars(ticker,interval){
    const config=yahooRequestConfig(interval);
    const url=new URL(YAHOO+"/"+encodeURIComponent(ticker));
    url.searchParams.set("range",config.range);url.searchParams.set("interval",config.source);url.searchParams.set("events","history");
    const response=await fetch(url.toString(),{cache:"no-store",headers:{Accept:"application/json"}});
    const body=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(body?.chart?.error?.description||"Yahoo Finance yanıt vermedi ("+response.status+").");
    const result=body?.chart?.result?.[0];
    if(!result||!Array.isArray(result.timestamp))throw new Error(body?.chart?.error?.description||ticker+" için Yahoo Finance mum verisi bulunamadı.");
    const q=result.indicators?.quote?.[0]||{},safe=n=>n==null?NaN:Number(n);
    const rows=result.timestamp.map((timestamp,i)=>{
      const close=safe(q.close?.[i]),open=safe(q.open?.[i]),high=safe(q.high?.[i]),low=safe(q.low?.[i]);
      if(!Number.isFinite(timestamp)||!Number.isFinite(close))return null;
      return {time:Number(timestamp),open:Number.isFinite(open)?open:close,high:Number.isFinite(high)?high:close,low:Number.isFinite(low)?low:close,close,volume:safe(q.volume?.[i])||0};
    }).filter(Boolean).sort((a,b)=>a.time-b.time);
    const bars=config.bucket?aggregateYahooBars(rows,config.bucket):rows;
    if(!bars.length)throw new Error(ticker+" için kullanılabilir mum bulunamadı.");
    const meta=result.meta||{},last=bars[bars.length-1],previous=bars.length>1?bars[bars.length-2].close:null;
    const price=safe(meta.regularMarketPrice),prior=safe(meta.chartPreviousClose??meta.previousClose);
    const dayHigh=safe(meta.regularMarketDayHigh),dayLow=safe(meta.regularMarketDayLow),vol=safe(meta.regularMarketVolume);
    const quote={
      lastPrice:String(Number.isFinite(price)?price:last.close),
      highPrice:Number.isFinite(dayHigh)?dayHigh:last.high,lowPrice:Number.isFinite(dayLow)?dayLow:last.low,
      volume:Number.isFinite(vol)?vol:last.volume,
      priceChangePercent:Number.isFinite(price)&&Number.isFinite(prior)&&prior!==0?((price/prior)-1)*100:(previous?((last.close/previous)-1)*100:0)
    };
    return {bars,quote,meta};
  }
  async function fetchYahooGoldBars(interval){
    const [gold,fx]=await Promise.all([fetchYahooBars("GC=F",interval),fetchYahooBars("USDTRY=X",interval)]);
    let fxIndex=0,lastFx=null;const grams=[];
    for(const b of gold.bars){
      while(fxIndex<fx.bars.length&&fx.bars[fxIndex].time<=b.time)lastFx=fx.bars[fxIndex++];
      const f=lastFx||fx.bars[0];if(!f||Math.abs(b.time-f.time)>3*86400)continue;
      grams.push({time:b.time,open:b.open*f.open/TROY_OUNCE_GRAMS,high:b.high*f.high/TROY_OUNCE_GRAMS,low:b.low*f.low/TROY_OUNCE_GRAMS,close:b.close*f.close/TROY_OUNCE_GRAMS,volume:b.volume||0});
    }
    if(!grams.length)throw new Error("Ons altın ve USD/TRY verileri eşleştirilemedi.");
    const last=grams[grams.length-1],prior=grams.length>1?grams[grams.length-2].close:null;
    return {bars:grams,quote:{lastPrice:String(last.close),highPrice:last.high,lowPrice:last.low,volume:last.volume,priceChangePercent:prior?((last.close/prior)-1)*100:0},source:"Yahoo Finance · GC=F × USDTRY=X ÷ 31,1034768",delay:"Hesaplanan gram altın referansı · kuyumcu alış/satış fiyatı değildir"};
  }

  async function fetchQuote(symbol){
    const item=instrument(symbol);if(!item)return null;
    if(item.type==="bist"){
      try{return (await fetchYahooBars(item.ticker+".IS","15m")).quote;}
      catch(yahooError){
        const key=getIstfinKey();if(!key)return null;
        const url=new URL(ISTFIN+"/quotes");url.searchParams.set("symbols",item.pair);
        const response=await fetch(url.toString(),{cache:"no-store",headers:{Authorization:"Bearer "+key,Accept:"application/json"}});
        if(!response.ok)return null;const row=(await response.json()).data?.find(x=>x.symbol===item.pair);if(!row)return null;
        return {lastPrice:String(row.price??row.last??""),highPrice:row.high,lowPrice:row.low,volume:row.volume,priceChangePercent:Number(row.changePercent)||0};
      }
    }
    if(item.type==="gold")return (await fetchYahooGoldBars("15m")).quote;
    if(item.type==="forex"||item.type==="commodity"||item.type==="index"||item.type==="stock")return (await fetchYahooBars(item.pair,"15m")).quote;
    if(item.provider==="okxSpot"||item.provider==="okxSwap"){
      const url=new URL(OKX+"/api/v5/market/ticker");url.searchParams.set("instId",item.pair);
      const response=await fetch(url.toString(),{cache:"no-store"});if(!response.ok)return null;
      const row=(await response.json()).data?.[0];if(!row)return null;
      const last=Number(row.last),open=Number(row.open24h);
      const quoteVolume=Number(row.volCcy24h??row.vol24h);
      return {lastPrice:String(last),highPrice:Number(row.high24h),lowPrice:Number(row.low24h),volume:quoteVolume,quoteVolume,volumeCurrency:item.currency||"",priceChangePercent:open?((last/open)-1)*100:0};
    }
    const base=item.provider==="binanceFutures"?BINANCE_FUTURES+"/fapi/v1/ticker/24hr":BINANCE+"/ticker/24hr";
    const url=new URL(base);url.searchParams.set("symbol",item.pair);
    const response=await fetch(url.toString(),{cache:"no-store"});if(!response.ok)return null;
    const row=await response.json();
    const quoteVolume=Number(row.quoteVolume),baseVolume=Number(row.volume);
    return {lastPrice:row.lastPrice,highPrice:row.highPrice,lowPrice:row.lowPrice,volume:Number.isFinite(quoteVolume)?quoteVolume:baseVolume,quoteVolume:Number.isFinite(quoteVolume)?quoteVolume:null,baseVolume,volumeCurrency:item.currency||"",priceChangePercent:Number(row.priceChangePercent)||0};
  }

  async function getMarketData(item,interval){
    if(item.type==="bist"){
      try{
        const r=await fetchYahooBars(item.ticker+".IS",interval);
        return {bars:r.bars,quote:r.quote,source:"Yahoo Finance · "+item.ticker+".IS",delay:"BIST · Yahoo Finance gecikmeli veri (resmî olmayan endpoint)"};
      }catch(yahooError){
        if(getIstfinKey()){
          const [history,quote]=await Promise.all([fetchIstfinBars(item.pair,interval),fetchQuote(item.id).catch(()=>null)]);
          return {bars:history,quote,source:"istfin API · yedek bağlantı",delay:"BIST · istfin abonelik planına bağlı"};
        }
        throw new Error("Yahoo Finance "+item.ticker+".IS verisini alamadı. "+(yahooError.message||"Bağlantıyı kontrol edip yeniden dene.")+" Yahoo verisi geçici olarak engellenmiş veya limitlenmiş olabilir.");
      }
    }
    if(item.type==="gold")return await fetchYahooGoldBars(interval);
    if(item.type==="stock"||item.type==="index"){
      const r=await fetchYahooBars(item.pair,interval);
      return {bars:r.bars,quote:r.quote,source:"Yahoo Finance · "+item.pair,delay:marketDelayDescription(item)};
    }
    if(item.type==="forex"||item.type==="commodity"){
      const r=await fetchYahooBars(item.pair,interval);
      return {bars:r.bars,quote:r.quote,source:"Yahoo Finance · "+item.pair,delay:item.type==="forex"?"Forex · Yahoo Finance referans verisi":"Emtia vadeli kontratı · Yahoo Finance referans verisi"};
    }
    const liveSpotQuote=isBinanceSpotInstrument(item)?binanceLiveQuotes.get(String(item.pair).toUpperCase()):null;
    const quotePromise=isBinanceSpotInstrument(item)&&liveSpotQuote
      ?Promise.resolve(liveSpotQuote)
      :fetchQuote(item.id).catch(()=>null);
    if(item.provider==="binanceFutures"){
      const [history,quote]=await Promise.all([fetchBinanceFuturesBars(item.pair,interval),quotePromise]);
      return {bars:history.slice(-500),stochWarmupBars:history.slice(0,-500),quote,source:"Binance USDⓈ-M Perpetual",delay:"Kripto vadeli · gerçek zamanlı"};
    }
    if(item.provider==="okxSpot"||item.provider==="okxSwap"){
      const [history,quote]=await Promise.all([fetchOkxBars(item.pair,interval),quotePromise]);
      return {bars:history.slice(-500),stochWarmupBars:history.slice(0,-500),quote,source:item.provider==="okxSwap"?"OKX Perpetual":"OKX Spot",delay:"OKX · gerçek zamanlı"};
    }
    try {
      const [history,quote]=await Promise.all([fetchBinanceBars(item.pair,mapChartInterval(item,interval)),quotePromise]);
      let stochWarmupBars=[];
      if(history.length){
        // Fetch candles immediately before the first displayed candle. This lets
        // Stoch RSI calculate its first visible K/D values without shifting its
        // start to the right.
        stochWarmupBars=await fetchBinanceBars(item.pair,mapChartInterval(item,interval),{
          limit:stochRsiWarmupCount(),
          endTime:Number(history[0].time)*1000-1
        }).catch(()=>[]);
      }
      return {bars:history,stochWarmupBars,quote,source:"Binance public market data",delay:"Binance spot · gerçek zamanlı"};
    } catch (binanceError) {
      // Public fallback providers keep the chart usable when Binance endpoints are unavailable on a mobile network.
      const okxPair=String(item.pair||"").replace(/USDT$/,"-USDT");
      const yahooPair=String(item.pair||"").replace(/(USDT|BUSD|USDC)$/,"-USD");
      const fallbacks=[];
      if(okxPair!==item.pair&&/^[A-Z0-9]+-USDT$/.test(okxPair)){
        fallbacks.push(fetchOkxBars(okxPair,interval).then(history=>({
          bars:history.slice(-1000),stochWarmupBars:history.slice(0,-1000),
          quote:null,source:"OKX Spot · Binance yedek",delay:"Kripto · OKX yedek piyasa verisi"
        })));
      }
      if(yahooPair!==item.pair&&/^[A-Z0-9]+-USD$/.test(yahooPair)){
        fallbacks.push(fetchYahooBars(yahooPair,interval).then(result=>{
          const visible=result.bars.slice(-1000);
          const warmupStart=Math.max(0,result.bars.length-visible.length-stochRsiWarmupCount());
          return {
            bars:visible,
            stochWarmupBars:result.bars.slice(warmupStart,result.bars.length-visible.length),
            quote:result.quote,source:"Yahoo Finance · Binance yedek",
            delay:"Kripto · Yahoo Finance referans verisi (gecikmeli)"
          };
        }));
      }
      if(fallbacks.length){
        try{
          const backup=await Promise.any(fallbacks);
          if(backup.bars.length)return {...backup,stochWarmupBars:[]};
        }catch{}
      }
      throw binanceError;
    }
  }

    function mapChartInterval(item, interval) {
    if (item.type === "gold") return interval;
    return interval;
  }

  function chartPriceDecimals(item,price){
    if(item?.type==="crypto"&&Number.isFinite(Number(price))&&Number(price)>0&&Number(price)<1)return Math.min(8,Math.max(5,Math.ceil(-Math.log10(Number(price)))+3));
    return Math.max(0,Math.min(8,Math.round(Number(item?.decimals)||2)));
  }

  function ensureMainSeries() {
    if (!chart) return;
    const L = window.LightweightCharts;
    const precision=chartPriceDecimals(instrument(),bars[bars.length-1]?.close);
    const chartPriceFormat={type:"price",precision,minMove:Math.pow(10,-precision)};
    if (candleSeries) { chart.removeSeries(candleSeries); candleSeries = null; }
    if (lineSeries) { chart.removeSeries(lineSeries); lineSeries = null; }
    if (volumeSeries) { chart.removeSeries(volumeSeries); volumeSeries = null; }
    if (chartType === "candles") {
      candleSeries = chart.addSeries(L.CandlestickSeries,{
        upColor:"#169b78",downColor:"#d94f64",
        borderUpColor:"#0e8065",borderDownColor:"#b93f54",
        wickUpColor:"#0e8065",wickDownColor:"#b93f54",
        priceFormat:chartPriceFormat,priceLineVisible:true,lastValueVisible:true
      });
    } else {
      lineSeries = chart.addSeries(L.LineSeries,{
        color:"#55c9e8",lineWidth:2,priceFormat:chartPriceFormat,priceLineVisible:true,lastValueVisible:true,
        crosshairMarkerVisible:true
      });
    }
    volumeSeries = chart.addSeries(L.HistogramSeries,{
      priceFormat:{type:"volume"},priceScaleId:"volume",lastValueVisible:false,priceLineVisible:false
    });
    volumeSeries.priceScale().applyOptions({scaleMargins:{top:.82,bottom:0},visible:false});
  }

  function clearOverlaySeries() {
    if (!chart) return;
    for (const series of overlaySeries) {
      try { chart.removeSeries(series); } catch {}
    }
    overlaySeries = [];
  }

  function addOverlayLine(data,color,title,width=2,style) {
    if (!chart || !data.length) return null;
    const s = chart.addSeries(window.LightweightCharts.LineSeries,{
      color,lineWidth:width,title,priceLineVisible:false,lastValueVisible:false,
      crosshairMarkerVisible:false,lineStyle:style
    });
    s._byboraTitle=title;
    s.setData(data.filter(p=>Number.isFinite(p.value)));
    overlaySeries.push(s);
    return s;
  }

  function sma(values,period) {
    const out=[];let sum=0;
    for(let i=0;i<values.length;i++){
      sum+=values[i].close;
      if(i>=period)sum-=values[i-period].close;
      if(i>=period-1)out.push({time:values[i].time,value:sum/period});
    }
    return out;
  }

  function ema(values,period) {
    const out=[];const k=2/(period+1);let prev=null;
    for(const row of values){
      prev=prev===null?row.close:row.close*k+prev*(1-k);
      out.push({time:row.time,value:prev});
    }
    return out;
  }

  function bollinger(values,period=20,mult=2) {
    const mid=sma(values,period);const upper=[],lower=[];
    for(let i=period-1;i<values.length;i++){
      const slice=values.slice(i-period+1,i+1);
      const mean=mid[i-period+1].value;
      const variance=slice.reduce((acc,x)=>acc+Math.pow(x.close-mean,2),0)/period;
      const sd=Math.sqrt(variance);
      upper.push({time:values[i].time,value:mean+mult*sd});
      lower.push({time:values[i].time,value:mean-mult*sd});
    }
    return {mid,upper,lower};
  }

  function vwap(values) {
    let pv=0,v=0,session=null;const out=[];
    for(const row of values){
      const key=new Date(row.time*1000).toISOString().slice(0,10);
      if(key!==session){session=key;pv=0;v=0;}
      const volume=row.volume||0;const typical=(row.high+row.low+row.close)/3;
      pv+=typical*volume;v+=volume;
      if(v>0)out.push({time:row.time,value:pv/v});
    }
    return out;
  }

  function rsi(values,period=14) {
    const out=[];let avgGain=0,avgLoss=0;
    for(let i=1;i<values.length;i++){
      const diff=values[i].close-values[i-1].close;
      const gain=Math.max(0,diff),loss=Math.max(0,-diff);
      if(i<=period){avgGain+=gain/period;avgLoss+=loss/period;}
      else {avgGain=(avgGain*(period-1)+gain)/period;avgLoss=(avgLoss*(period-1)+loss)/period;}
      if(i>=period){
        const rs=avgLoss===0?100:avgGain/avgLoss;
        const val=avgLoss===0?100:100-(100/(1+rs));
        out.push({time:values[i].time,value:val});
      }
    }
    return out;
  }

  function macd(values,fast=macdParams.fast,slow=macdParams.slow,signalPeriod=macdParams.signal){
    const fastEma=ema(values,fast),slowEma=ema(values,slow),signal=[];
    const line=fastEma.map((v,i)=>({time:v.time,value:v.value-slowEma[i].value}));
    const k=2/(signalPeriod+1);let s=null;const hist=[];
    line.forEach(v=>{s=s===null?v.value:v.value*k+s*(1-k);signal.push({time:v.time,value:s});hist.push({time:v.time,value:v.value-s});});
    return {line,signal,hist};
  }
  function studyTitle(id){
    if(id==="MACD")return "MACD ("+macdParams.fast+","+macdParams.slow+","+macdParams.signal+")";
    if(id==="STOCHRSI")return "Stoch RSI ("+stochRsiParams.rsi+","+stochRsiParams.stoch+","+stochRsiParams.k+","+stochRsiParams.d+")";
    if(id==="BB")return "BB ("+overlayParams.bb+", "+overlayParams.deviation+")";
    return studies.find(s=>s.id===id)?.label||id;
  }
  function simpleAverage(points,period){const out=[];for(let i=period-1;i<points.length;i++){let sum=0;for(let j=i-period+1;j<=i;j++)sum+=points[j].value;out.push({time:points[i].time,value:sum/period});}return out;}
  function stochRsiInputBars(){
    if(!bars.length)return [];
    const firstVisibleTime=Number(bars[0].time),byTime=new Map();
    stochRsiHistoryBars.forEach(point=>{const time=Number(point.time);if(Number.isFinite(time)&&time<firstVisibleTime)byTime.set(time,point);});
    bars.forEach(point=>byTime.set(Number(point.time),point));
    return [...byTime.entries()].sort((a,b)=>a[0]-b[0]).map(entry=>entry[1]);
  }
  function visibleStochRsiPoints(points){
    // Use the main candle timestamps verbatim, including the earliest and latest
    // candles. Warm-up bars calculate the true first values; 50 is a safe
    // neutral fallback only if a data provider cannot supply enough history.
    return alignStudyToMainCandles(points,50);
  }
  function stochRsiWarmupCount(){
    return Math.min(1000,Math.max(64,
      Number(stochRsiParams.rsi)+Number(stochRsiParams.stoch)+
      Number(stochRsiParams.k)+Number(stochRsiParams.d)+8));
  }
  function rememberStochRsiWarmupBar(bar){
    if(!bar||!Number.isFinite(Number(bar.time)))return;
    const time=Number(bar.time),index=stochRsiHistoryBars.findIndex(point=>Number(point.time)===time);
    if(index>=0)stochRsiHistoryBars[index]=bar;else stochRsiHistoryBars.push(bar);
    stochRsiHistoryBars.sort((a,b)=>Number(a.time)-Number(b.time));
    if(stochRsiHistoryBars.length>1000)stochRsiHistoryBars=stochRsiHistoryBars.slice(-1000);
  }
  function stochRsi(values,rsiLength=stochRsiParams.rsi,stochLength=stochRsiParams.stoch,smoothK=stochRsiParams.k,smoothD=stochRsiParams.d){
    const rsiPoints=rsi(values,rsiLength),raw=[];
    for(let i=stochLength-1;i<rsiPoints.length;i++){
      const window=rsiPoints.slice(i-stochLength+1,i+1),min=Math.min(...window.map(x=>x.value)),max=Math.max(...window.map(x=>x.value)),current=rsiPoints[i].value;
      raw.push({time:rsiPoints[i].time,value:max===min?50:((current-min)/(max-min))*100});
    }
    const k=simpleAverage(raw,smoothK),d=simpleAverage(k,smoothD);
    return {k,d};
  }
  function applyStochRsiParams(){
    const rsiPeriod=Math.round(Number($("stochRsiLength").value)),stochPeriod=Math.round(Number($("stochRsiWindow").value)),smoothK=Math.round(Number($("stochRsiK").value)),smoothD=Math.round(Number($("stochRsiD").value));
    if(![rsiPeriod,stochPeriod,smoothK,smoothD].every(Number.isInteger)||rsiPeriod<2||rsiPeriod>500||stochPeriod<2||stochPeriod>500||smoothK<1||smoothK>200||smoothD<1||smoothD>500){toast("Stoch RSI periyotları geçersiz. RSI/Stoch 2–500, K 1–200, D 1–500 olmalı.");return;}
    stochRsiParams={rsi:rsiPeriod,stoch:stochPeriod,k:smoothK,d:smoothD};try{localStorage.setItem(STOCH_RSI_KEY,JSON.stringify(stochRsiParams));}catch{}
    if(!activeStudies.includes("STOCHRSI")){activeStudies.push("STOCHRSI");saveStudies();}
    renderStudies();toast("Stoch RSI ayarları kaydedildi: "+rsiPeriod+"/"+stochPeriod+"/"+smoothK+"/"+smoothD);
  }
  function applyOverlayParams(){
    const bbPeriod=Math.round(Number($("bbPeriod").value)),deviation=Number($("bbDeviation").value);
    if(!Number.isInteger(bbPeriod)||bbPeriod<2||bbPeriod>1000||!Number.isFinite(deviation)||deviation<.1||deviation>10){toast("BB periyodu 2–1000 ve sapma 0,1–10 aralığında olmalı.");return;}
    overlayParams={bb:bbPeriod,deviation};try{localStorage.setItem(OVERLAY_PARAMS_KEY,JSON.stringify(overlayParams));}catch{}
    if(!activeStudies.includes("BB"))activeStudies.push("BB");
    saveStudies();renderStudies();toast("Bollinger "+bbPeriod+"/"+deviation+" ayarları kaydedildi.");
  }
  function applyMacdParams(){
    const fast=Math.round(Number($("macdFast").value)),slow=Math.round(Number($("macdSlow").value)),signal=Math.round(Number($("macdSignal").value));
    if(!Number.isInteger(fast)||!Number.isInteger(slow)||!Number.isInteger(signal)||fast<1||fast>1000||slow<1||slow>1000||signal<1||signal>1000){toast("MACD periyotları 1–1000 arasında olmalı.");return;}
    macdParams={fast,slow,signal};try{localStorage.setItem(MACD_KEY,JSON.stringify(macdParams));}catch{}
    if(!activeStudies.includes("MACD")){activeStudies.push("MACD");saveStudies();}
    renderStudies();toast("MACD ayarları kaydedildi: "+fast+"/"+slow+"/"+signal);
  }

  function stochastic(values,period=14) {
    const actual=new Map();
    for(let i=period-1;i<values.length;i++){
      const slice=values.slice(i-period+1,i+1);
      const hi=Math.max(...slice.map(x=>x.high)),lo=Math.min(...slice.map(x=>x.low));
      const value=hi===lo?50:((values[i].close-lo)/(hi-lo))*100;
      actual.set(values[i].time,value);
    }
    return values.map(bar=>({time:bar.time,value:actual.has(bar.time)?actual.get(bar.time):50}));
  }

  function renderStudies() {
    if (!chart || !bars.length) return;
    clearOverlaySeries();
    const close = bars;
    maSlots.forEach((slot,index)=>{
      if(!slot.enabled)return;
      const name=slot.type+" "+slot.period;
      const points=slot.type==="EMA"?ema(close,slot.period):sma(close,slot.period);
      addOverlayLine(points,MA_SLOT_COLORS[index],name,1.8);
    });
    if (activeStudies.includes("BB")) {
      const bb=bollinger(close,overlayParams.bb,overlayParams.deviation);
      addOverlayLine(bb.upper,"rgba(132,157,190,.8)","BB Upper",1);
      addOverlayLine(bb.mid,"rgba(132,157,190,.55)","BB Mid",1);
      addOverlayLine(bb.lower,"rgba(132,157,190,.8)","BB Lower",1);
    }
    if (activeStudies.includes("VWAP")) addOverlayLine(vwap(close),"#e9a66a","VWAP",2);
    renderLowerStudies();
    renderStudyChips();
  }

  function renderLowerStudies() {
    const host=$("lowerIndicatorCharts");
    host.innerHTML="";
    lowerCharts.forEach(c=>{try{c.remove()}catch{}});
    lowerCharts=[];
    if (!bars.length || !window.LightweightCharts) return;
    const L=window.LightweightCharts;
    const compactViewport=window.matchMedia("(max-width:760px)").matches;
    const lower = activeStudies.filter(id=>["STOCHRSI","MACD","STOCH"].includes(id));
    lower.forEach(id=>{
      const wrap=document.createElement("div");
      wrap.className="lower-chart-wrap"+(id==="STOCHRSI"?" stoch-rsi-chart-wrap":id==="MACD"?" macd-chart-wrap":"");
      const title=document.createElement("div");
      title.className="lower-chart-title";
      title.textContent=studyTitle(id);
      const mount=document.createElement("div");
      mount.className="lower-indicator-chart";
      wrap.append(title,mount);
      host.appendChild(wrap);
      const c=L.createChart(mount,{
        autoSize:true,
        layout:{background:{type:L.ColorType.Solid,color:"#070a0f"},textColor:"#7f93aa",fontFamily:"DM Sans,sans-serif",fontSize:compactViewport?8:10},
        grid:{vertLines:{color:"rgba(132,157,188,.035)"},horzLines:{color:"rgba(132,157,188,.06)"}},
        rightPriceScale:{borderColor:"rgba(145,170,199,.13)",autoScale:true,minimumWidth:compactViewport?48:68,scaleMargins:id==="STOCHRSI"?{top:.23,bottom:.12}:id==="MACD"?{top:.08,bottom:.18}:{top:.08,bottom:.18}},
        timeScale:{visible:false,borderColor:"rgba(145,170,199,.1)",rightOffset:0,barSpacing:7,minBarSpacing:.5,fixLeftEdge:false},
        crosshair:{mode:L.CrosshairMode.Normal},
        localization:{locale:"tr-TR",timeFormatter:chartCrosshairTimeFormatter}
      });
      lowerCharts.push(c);
      if (id==="STOCHRSI") {
        const values=stochRsi(stochRsiInputBars());
        const k=c.addSeries(L.LineSeries,{color:"#b48cff",lineWidth:2,priceLineVisible:false,lastValueVisible:true,title:"%K"});
        const d=c.addSeries(L.LineSeries,{color:"#e9b968",lineWidth:1,priceLineVisible:false,lastValueVisible:true,title:"%D"});
        k.setData(visibleStochRsiPoints(values.k));d.setData(visibleStochRsiPoints(values.d));
        c._byboraLiveSeries={id,k,d};
        k.createPriceLine({price:80,color:"rgba(255,113,134,.55)",lineStyle:L.LineStyle.Dashed,lineWidth:1,axisLabelVisible:false,title:"80"});
        k.createPriceLine({price:20,color:"rgba(69,214,195,.55)",lineStyle:L.LineStyle.Dashed,lineWidth:1,axisLabelVisible:false,title:"20"});
      } else if (id==="MACD") {
        const m=macd(bars);
        const h=c.addSeries(L.HistogramSeries,{priceLineVisible:false,lastValueVisible:false});
        const histogram=m.hist.map(x=>({time:x.time,value:x.value,color:x.value>=0?"rgba(53,214,160,.5)":"rgba(255,113,134,.5)"}));
        h.setData(alignStudyToMainCandles(histogram,{value:0,color:"rgba(132,157,188,.12)"}));
        const s1=c.addSeries(L.LineSeries,{color:"#62a9ff",lineWidth:1,priceLineVisible:false,lastValueVisible:false});
        const s2=c.addSeries(L.LineSeries,{color:"#f0bd62",lineWidth:1,priceLineVisible:false,lastValueVisible:false});
        s1.setData(alignStudyToMainCandles(m.line,0));s2.setData(alignStudyToMainCandles(m.signal,0));
        c._byboraLiveSeries={id,h,s1,s2};
      } else {
        const s=c.addSeries(L.LineSeries,{color:"#e4b86b",lineWidth:2,priceLineVisible:false,lastValueVisible:true});
        s.setData(alignStudyToMainCandles(stochastic(bars),50));
        c._byboraLiveSeries={id,s};
        s.createPriceLine({price:80,color:"rgba(255,113,134,.55)",lineStyle:L.LineStyle.Dashed,lineWidth:1,axisLabelVisible:false});
        s.createPriceLine({price:20,color:"rgba(69,214,195,.55)",lineStyle:L.LineStyle.Dashed,lineWidth:1,axisLabelVisible:false});
      }
      c.timeScale().subscribeVisibleLogicalRangeChange(range=>syncRawChartRanges(c,range));
      const mainRange=chart.timeScale().getVisibleLogicalRange();
      if(mainRange){try{c.timeScale().setVisibleLogicalRange({from:mainRange.from,to:mainRange.to});}catch{}}
    });
  }

  function renderStudyChips() {
    document.querySelectorAll("[data-study]").forEach(button=>button.classList.toggle("active",activeStudies.includes(button.dataset.study)));
    const bbChip=document.querySelector('[data-study="BB"] span');if(bbChip)bbChip.textContent=overlayParams.bb+"/"+overlayParams.deviation;
    const macdChip=document.querySelector('[data-study="MACD"] span');if(macdChip)macdChip.textContent=macdParams.fast+"/"+macdParams.slow+"/"+macdParams.signal;
    const stochChip=document.querySelector('[data-study="STOCHRSI"] span');if(stochChip)stochChip.textContent=stochRsiParams.rsi+"/"+stochRsiParams.stoch+"/"+stochRsiParams.k+"/"+stochRsiParams.d;
    const host=$("activeStudyList");host.innerHTML="";
    if (!activeStudies.length&&!maSlots.some(slot=>slot.enabled)) {
      const span=document.createElement("span");span.className="subtle-copy";span.textContent="Henüz gösterge eklenmedi.";host.appendChild(span);return;
    }
    maSlots.forEach((slot,index)=>{
      if(!slot.enabled)return;
      const pill=document.createElement("span");pill.className="active-study-pill";
      pill.append(document.createTextNode(slot.type+" "+slot.period));
      const remove=document.createElement("button");remove.type="button";remove.textContent="×";
      remove.setAttribute("aria-label","Hareketli ortalamayı kapat");
      remove.addEventListener("click",()=>{
        maSlots[index]={...maSlots[index],enabled:false};saveMaSlots();
        renderMovingAverageControls();renderStudies();renderStudyChips();
      });
      pill.appendChild(remove);host.appendChild(pill);
    });
    activeStudies.forEach(id=>{
      const item=studies.find(x=>x.id===id);if(!item)return;
      const pill=document.createElement("span");pill.className="active-study-pill";pill.append(document.createTextNode(studyTitle(id)));
      const remove=document.createElement("button");remove.type="button";remove.textContent="×";remove.addEventListener("click",()=>toggleStudy(id));
      pill.appendChild(remove);host.appendChild(pill);
    });
  }

  function toggleStudy(id) {
    activeStudies=activeStudies.includes(id)?activeStudies.filter(x=>x!==id):[...activeStudies,id];
    saveStudies();
    renderStudies();
    $("saveState").innerHTML="<i></i> Gösterge seti kaydedildi";
  }

  function restoreDrawingLines() {
    const priceSeries=activePriceSeries();
    if (!chart || !priceSeries) return;
    drawingLines.forEach(d=>{
      if (d.type==="horizontal") {
        d._runtimeId = priceSeries.createPriceLine({price:d.price,color:d.color||"#e8bd68",lineWidth:1,lineStyle:window.LightweightCharts.LineStyle.Dashed,axisLabelVisible:true,title:d.title||"Seviye"});
      } else if (d.type==="trend" && d.points?.length===2) {
        const s=chart.addSeries(window.LightweightCharts.LineSeries,{color:d.color||"#e8bd68",lineWidth:2,priceLineVisible:false,lastValueVisible:false});
        s.setData(d.points);
        d._runtimeId=s;
        drawingSeriesRuntime.push(s);
      } else if (d.type==="fib" && Array.isArray(d.levels)) {
        d._runtimeId=[];
        d.levels.forEach(level=>{
          d._runtimeId.push(priceSeries.createPriceLine({price:level.price,color:"#e8bd68",lineWidth:1,lineStyle:window.LightweightCharts.LineStyle.Dashed,axisLabelVisible:true,title:level.label}));
        });
      }
    });
  }

  function clearDrawings() {
    const priceSeries=activePriceSeries();
    if (priceSeries) {
      drawingLines.forEach(d=>{
        try {
          if (d.type==="horizontal" && d._runtimeId) priceSeries.removePriceLine(d._runtimeId);
          if (d.type==="fib") d._runtimeId?.forEach(l=>priceSeries.removePriceLine(l));
        } catch {}
      });
    }
    clearDrawingRuntime();
    drawingLines=[];
    saveDrawings();
    renderDrawingList();
  }

  function renderDrawingList() {
    const host=$("activeDrawings");host.innerHTML="";
    drawingLines.forEach((d,i)=>{
      const label=d.type==="horizontal"?"Yatay çizgi":d.type==="trend"?"Trend çizgisi":"Fibonacci";
      const item=document.createElement("span");item.className="active-study-pill";
      const text=document.createElement("span");text.textContent=label+(d.price?" · "+fmtPrice(d.price,instrument()?.decimals||2):"");
      const btn=document.createElement("button");btn.textContent="×";btn.addEventListener("click",()=>{
        const priceSeries=activePriceSeries();
        if (d.type==="horizontal" && d._runtimeId && priceSeries) priceSeries.removePriceLine(d._runtimeId);
        if (d.type==="fib" && priceSeries) d._runtimeId?.forEach(x=>priceSeries.removePriceLine(x));
        if (d.type==="trend" && d._runtimeId) {
          try { chart?.removeSeries(d._runtimeId); } catch {}
          drawingSeriesRuntime=drawingSeriesRuntime.filter(x=>x!==d._runtimeId);
        }
        drawingLines.splice(i,1);saveDrawings();renderDrawingList();
      });
      item.append(text,btn);host.appendChild(item);
    });
  }

  function beginDrawing(mode) {
    drawingMode=mode;firstDrawPoint=null;
    document.querySelectorAll("[data-drawing]").forEach(b=>b.classList.toggle("active",b.dataset.drawing===mode));
    $("drawingHint").textContent=mode==="horizontal"?"Yatay çizgi yerleştirmek için grafikte bir fiyata dokun.":
      mode==="trend"?"Trend çizgisi için önce başlangıç, sonra bitiş noktasına dokun.":
      "Fibonacci için önce dip, sonra tepe (veya tersi) noktasına dokun.";
    if (mode==="clear") { clearDrawings();drawingMode=null;document.querySelectorAll("[data-drawing]").forEach(b=>b.classList.remove("active"));toast("Çizimler temizlendi.");}
  }

  function onChartClick(param) {
    const priceSeries=activePriceSeries();
    if (!drawingMode || !param?.point || !param.time || !priceSeries) return;
    const price=priceSeries.coordinateToPrice(param.point.y);
    if (!Number.isFinite(price)) return;
    const point={time:param.time,price};
    if (drawingMode==="horizontal") {
      const item={type:"horizontal",price,color:"#e8bd68",title:"Seviye"};
      item._runtimeId=priceSeries.createPriceLine({price,color:item.color,lineWidth:1,lineStyle:window.LightweightCharts.LineStyle.Dashed,axisLabelVisible:true,title:"Seviye"});
      drawingLines.push(item);
      drawingMode=null;
    } else if (!firstDrawPoint) {
      firstDrawPoint=point;
      $("drawingHint").textContent="İlk nokta seçildi. Şimdi ikinci noktaya dokun.";
      return;
    } else if (drawingMode==="trend") {
      const points=[firstDrawPoint,point].sort((a,b)=>a.time-b.time);
      const series=chart.addSeries(window.LightweightCharts.LineSeries,{color:"#e8bd68",lineWidth:2,priceLineVisible:false,lastValueVisible:false});
      series.setData(points.map(x=>({time:x.time,value:x.price})));
      drawingLines.push({type:"trend",points:points.map(x=>({time:x.time,value:x.price})),_runtimeId:series});
      drawingMode=null;firstDrawPoint=null;
    } else if (drawingMode==="fib") {
      const high=Math.max(firstDrawPoint.price,point.price),low=Math.min(firstDrawPoint.price,point.price);
      const levels=[0,.236,.382,.5,.618,.786,1].map(r=>{
        const price=high-(high-low)*r;
        const item={price,label:(r*100).toFixed(1)+"%"};
        item.runtime=priceSeries.createPriceLine({price,color:"#e8bd68",lineWidth:1,lineStyle:window.LightweightCharts.LineStyle.Dashed,axisLabelVisible:true,title:item.label});
        return item;
      });
      drawingLines.push({type:"fib",levels:levels.map(x=>({price:x.price,label:x.label})),_runtimeId:levels.map(x=>x.runtime)});
      drawingMode=null;firstDrawPoint=null;
    }
    saveDrawings();renderDrawingList();
    $("drawingHint").textContent="Çizim telefona kaydedildi. Yeni araç seçebilir veya grafiği kullanabilirsin.";
    document.querySelectorAll("[data-drawing]").forEach(b=>b.classList.remove("active"));
  }

  function isBinanceSpotInstrument(item){
    return !!item&&item.type==="crypto"&&!item.provider?.startsWith("binanceFutures")&&!item.provider?.startsWith("okx")&&
      (String(item.id||"").startsWith("BINANCE:")||item.provider==="binanceSpot"||item.exchange==="BINANCE");
  }
  function binanceSpotItems(){
    const ids=[activeSymbol,...watchlist],unique=[...new Set(ids)];
    return unique.map(id=>instrument(id)).filter(isBinanceSpotInstrument);
  }
  function desiredBinanceStreams(){
    const streams=new Set();
    for(const item of binanceSpotItems()){
      const symbol=String(item.pair||"").toLowerCase();
      if(!symbol)continue;
      streams.add(symbol+"@ticker");
      if(item.id===activeSymbol){
        const interval=intervalBinance[activeInterval]||activeInterval;
        streams.add(symbol+"@kline_"+interval);
      }
    }
    return streams;
  }
  function sendBinanceSubscription(method,streams){
    const socket=binanceMarketSocket;
    if(!socket||socket.readyState!==window.WebSocket.OPEN||!streams.length)return false;
    try{socket.send(JSON.stringify({method,params:streams,id:binanceSocketRequestId++}));return true;}
    catch{return false;}
  }
  function scheduleBinanceReconnect(){
    if(binanceSocketReconnectTimer||!binanceWantedStreams.size)return;
    const delay=binanceSocketRetryDelay;
    binanceSocketRetryDelay=Math.min(30000,binanceSocketRetryDelay*2);
    binanceSocketReconnectTimer=setTimeout(()=>{
      binanceSocketReconnectTimer=null;
      if(binanceWantedStreams.size&&navigator.onLine!==false)connectBinanceMarketSocket();
    },delay);
  }
  function connectBinanceMarketSocket(){
    if(!binanceWantedStreams.size||binanceMarketSocket||!window.WebSocket)return;
    let socket;
    try{socket=new WebSocket("wss://stream.binance.com:443/ws");}
    catch{scheduleBinanceReconnect();return;}
    binanceMarketSocket=socket;binanceActiveStreams.clear();
    socket.onopen=()=>{
      if(binanceMarketSocket!==socket)return;
      binanceSocketRetryDelay=1000;
      const streams=[...binanceWantedStreams];
      if(sendBinanceSubscription("SUBSCRIBE",streams))streams.forEach(stream=>binanceActiveStreams.add(stream));
      clearTimeout(binanceSocketRotationTimer);
      // Binance Spot stream connections have a 24-hour lifetime; rotate before the server closes them.
      binanceSocketRotationTimer=setTimeout(()=>{if(binanceMarketSocket===socket)socket.close(1000,"scheduled stream rotation");},23*60*60*1000+30*60*1000);
      if(isBinanceSpotInstrument(instrument()))setStatus("BINANCE · BAĞLANDI","good");
    };
    socket.onmessage=event=>{
      if(binanceMarketSocket!==socket)return;
      binanceSocketLastMessageAt=Date.now();
      let message;
      try{message=JSON.parse(event.data);}catch{return;}
      const payload=message?.data??message;
      if(Array.isArray(payload)){payload.forEach(processBinanceStreamMessage);return;}
      processBinanceStreamMessage(payload);
    };
    socket.onerror=()=>{try{socket.close();}catch{}};
    socket.onclose=()=>{
      if(binanceMarketSocket!==socket)return;
      binanceMarketSocket=null;binanceActiveStreams.clear();
      clearTimeout(binanceSocketRotationTimer);binanceSocketRotationTimer=null;
      if(isBinanceSpotInstrument(instrument()))setStatus("BINANCE · YENİDEN BAĞLANIYOR","warn");
      scheduleBinanceReconnect();
    };
  }
  function syncBinanceLiveSubscriptions(){
    binanceWantedStreams=desiredBinanceStreams();
    if(!binanceWantedStreams.size){
      clearTimeout(binanceSocketReconnectTimer);binanceSocketReconnectTimer=null;
      const socket=binanceMarketSocket;binanceMarketSocket=null;binanceActiveStreams.clear();
      clearTimeout(binanceSocketRotationTimer);binanceSocketRotationTimer=null;
      if(socket){socket.onclose=null;try{socket.close(1000,"no Binance symbols in view");}catch{}}
      return;
    }
    clearTimeout(binanceSocketReconnectTimer);binanceSocketReconnectTimer=null;
    if(!binanceMarketSocket||binanceMarketSocket.readyState===window.WebSocket.CLOSED){connectBinanceMarketSocket();return;}
    if(binanceMarketSocket.readyState!==window.WebSocket.OPEN)return;
    const add=[...binanceWantedStreams].filter(stream=>!binanceActiveStreams.has(stream));
    const remove=[...binanceActiveStreams].filter(stream=>!binanceWantedStreams.has(stream));
    if(add.length&&sendBinanceSubscription("SUBSCRIBE",add))add.forEach(stream=>binanceActiveStreams.add(stream));
    if(remove.length&&sendBinanceSubscription("UNSUBSCRIBE",remove))remove.forEach(stream=>binanceActiveStreams.delete(stream));
  }
  function findBinanceSpotByPair(pair){
    const upper=String(pair||"").toUpperCase();
    return symbols.find(item=>isBinanceSpotInstrument(item)&&String(item.pair||"").toUpperCase()===upper)||null;
  }
  function loadWatchQuoteCache(){
    try{
      const saved=JSON.parse(localStorage.getItem(WATCH_QUOTE_CACHE_KEY)||"{}");
      Object.entries(saved).slice(-250).forEach(([id,quote])=>{
        const value=Number(quote?.lastPrice);
        if(!id||!Number.isFinite(value)||value<=0)return;
        const change=quote.priceChangePercent==null?null:Number(quote.priceChangePercent);
        watchQuoteCache.set(id,{
          lastPrice:String(value),
          priceChangePercent:Number.isFinite(change)?change:null,
          updatedAt:Number(quote.updatedAt)||0
        });
      });
    }catch{}
  }
  function persistWatchQuoteCache(){
    if(watchQuoteCacheSaveTimer)return;
    watchQuoteCacheSaveTimer=setTimeout(()=>{
      watchQuoteCacheSaveTimer=null;
      try{
        const entries=[...watchQuoteCache.entries()].slice(-250);
        localStorage.setItem(WATCH_QUOTE_CACHE_KEY,JSON.stringify(Object.fromEntries(entries)));
      }catch{}
    },500);
  }
  function paintWatchlistQuoteRow(item,quote){
    const row=Array.from($("watchlist").querySelectorAll(".watch-row")).find(el=>el.dataset.symbol===item.id);
    if(!row||!quote)return;
    const value=Number(quote.lastPrice);
    if(Number.isFinite(value)&&value>0){
      row.querySelector("[data-quote-price]").textContent=fmtPrice(value,item.decimals);
    }
    const change=quote.priceChangePercent==null?NaN:Number(quote.priceChangePercent);
    if(Number.isFinite(change)){
      const label=row.querySelector("[data-quote-change]");
      label.textContent=(change>=0?"+":"")+change.toFixed(2)+"%";
      label.className=change>0?"up":change<0?"down":"";
    }
  }
  function updateWatchlistQuoteRow(item,quote){
    if(!item||!quote)return;
    const value=Number(quote.lastPrice??quote.price??quote.close);
    const old=watchQuoteCache.get(item.id)||{};
    if(Number.isFinite(value)&&value>0){
      const rawChange=quote.priceChangePercent??quote.changePercent;
      const change=rawChange==null?old.priceChangePercent:Number(rawChange);
      watchQuoteCache.set(item.id,{
        lastPrice:String(value),
        priceChangePercent:Number.isFinite(Number(change))?Number(change):null,
        updatedAt:Date.now()
      });
      persistWatchQuoteCache();
    }
    paintWatchlistQuoteRow(item,watchQuoteCache.get(item.id)||old);
  }
  function processBinanceTicker(data){
    if(!data?.s||data.e!=="24hrTicker")return;
    const item=findBinanceSpotByPair(data.s);
    if(!item)return;
    const last=Number(data.c),open=Number(data.o);
    if(!Number.isFinite(last)||!Number.isFinite(open))return;
    const quote={
      lastPrice:String(last),highPrice:Number(data.h),lowPrice:Number(data.l),
      quoteVolume:Number(data.q),volume:Number(data.q),baseVolume:Number(data.v),
      volumeCurrency:item.currency||"",priceChangePercent:Number.isFinite(Number(data.P))?Number(data.P):(open?((last/open)-1)*100:0),
      receivedAt:Date.now()
    };
    binanceLiveQuotes.set(String(data.s).toUpperCase(),quote);
    updateWatchlistQuoteRow(item,quote);
    const active=instrument();
    if(isBinanceSpotInstrument(active)&&active.pair===item.pair){
      renderInstrumentHeader(active,quote,bars[bars.length-1]);
      $("lastUpdate").textContent="Canlı veri "+fmtTime();
      setStatus("BINANCE · CANLI","good");
    }
  }
  function updateLiveOverlayAndStudies(){
    if(!bars.length)return;
    const last=bars[bars.length-1];
    const updateOverlay=(title,points)=>{
      const point=points[points.length-1],series=overlaySeries.filter(item=>item._byboraTitle===title);
      if(point)series.forEach(line=>{try{line.update(point);}catch{}});
    };
    maSlots.forEach(slot=>{
      if(slot.enabled)updateOverlay(slot.type+" "+slot.period,slot.type==="EMA"?ema(bars,slot.period):sma(bars,slot.period));
    });
    if(activeStudies.includes("BB")){
      const bb=bollinger(bars,overlayParams.bb,overlayParams.deviation);
      updateOverlay("BB Upper",bb.upper);updateOverlay("BB Mid",bb.mid);updateOverlay("BB Lower",bb.lower);
    }
    if(activeStudies.includes("VWAP"))updateOverlay("VWAP",vwap(bars));
    lowerCharts.forEach(chartPanel=>{
      const live=chartPanel._byboraLiveSeries;if(!live)return;
      try{
        if(live.id==="STOCHRSI"){
          const values=stochRsi(stochRsiInputBars());
          const lastK=values.k[values.k.length-1],lastD=values.d[values.d.length-1];
          if(lastK&&Number(lastK.time)===Number(last.time))live.k.update(lastK);
          if(lastD&&Number(lastD.time)===Number(last.time))live.d.update(lastD);
        }else if(live.id==="MACD"){
          const values=macd(bars),hist=values.hist[values.hist.length-1];
          live.h.update({...hist,color:hist.value>=0?"rgba(53,214,160,.5)":"rgba(255,113,134,.5)"});
          live.s1.update(values.line[values.line.length-1]);live.s2.update(values.signal[values.signal.length-1]);
        }else if(live.id==="STOCH"){
          const values=stochastic(bars);live.s.update(values[values.length-1]);
        }
      }catch{}
    });
    if(last)updateMarketRangeLevels();
  }
  function processBinanceKline(data){
    const active=instrument();
    if(!data?.s||data.e!=="kline"||!data.k||!isBinanceSpotInstrument(active)||String(active.pair).toUpperCase()!==String(data.s).toUpperCase())return;
    const k=data.k,time=Math.floor(Number(k.t)/1000);
    if(!Number.isFinite(time))return;
    const bar={time,open:Number(k.o),high:Number(k.h),low:Number(k.l),close:Number(k.c),volume:Number(k.v)||0};
    if(![bar.open,bar.high,bar.low,bar.close].every(Number.isFinite))return;
    const previous=bars[bars.length-1],timeScale=chart?.timeScale();
    const visibleRange=timeScale?.getVisibleLogicalRange();
    const oldLength=bars.length,oldLastIndex=oldLength-1;
    if(previous&&time<previous.time)return;
    let newBar=false,trimmed=false;
    if(previous&&time===previous.time)bars[bars.length-1]=bar;
    else{
      bars.push(bar);newBar=true;
      if(bars.length>2000){rememberStochRsiWarmupBar(bars.shift());trimmed=true;}
    }
    if(chartType==="candles"&&candleSeries)candleSeries.update({time,open:bar.open,high:bar.high,low:bar.low,close:bar.close});
    else if(lineSeries)lineSeries.update({time,value:bar.close});
    if(volumeSeries)volumeSeries.update({time,value:bar.volume,color:bar.close>=bar.open?"rgba(53,214,160,.28)":"rgba(255,113,134,.28)"});
    updateLiveOverlayAndStudies();
    if(newBar&&visibleRange&&timeScale){
      const wasFollowing=visibleRange.to>=oldLastIndex-4.5;
      const shift=trimmed?-1:(wasFollowing?1:0);
      try{
        timeScale.setVisibleLogicalRange({
          from:Math.max(0,visibleRange.from+shift),
          to:Math.max(1,visibleRange.to+shift)
        });
      }catch{}
    }
    const quote=binanceLiveQuotes.get(String(data.s).toUpperCase());
    if(quote)renderInstrumentHeader(active,quote,bar);
  }
  function processBinanceStreamMessage(data){
    if(!data||typeof data!=="object")return;
    if(data.e==="24hrTicker")processBinanceTicker(data);
    else if(data.e==="kline")processBinanceKline(data);
    else if(data.e==="serverShutdown"){try{binanceMarketSocket?.close();}catch{}}
  }

  function setTwelveDataState(label,ready=false){
    const node=$("twelveDataState");
    if(node){node.textContent=label;node.classList.toggle("ready",ready);}
  }
  function scheduleTwelveDataReconnect(){
    if(twelveDataReconnectTimer||!getTwelveDataKey()||!twelveDataWantedSymbols.length||twelveDataAuthFailed)return;
    const delay=twelveDataRetryDelay;
    twelveDataRetryDelay=Math.min(30000,twelveDataRetryDelay*2);
    twelveDataReconnectTimer=setTimeout(()=>{twelveDataReconnectTimer=null;connectTwelveDataSocket();},delay);
  }
  function updateExternalLiveBar(item,price,timestamp){
    if(item.id!==activeSymbol||!bars.length||!chart)return;
    const timeScale=chart.timeScale();
    const visibleRange=timeScale.getVisibleLogicalRange();
    const oldLength=bars.length,oldLastIndex=oldLength-1;
    const seconds=({"1m":60,"5m":300,"15m":900,"30m":1800,"1h":3600,"4h":14400,"1d":86400,"1w":604800,"1M":2592000})[activeInterval]||60;
    const time=Math.floor(timestamp/seconds)*seconds,previous=bars[bars.length-1];
    if(time<previous.time)return;
    let bar,newBar=false,trimmed=false;
    if(time===previous.time){
      previous.close=price;previous.high=Math.max(previous.high,price);previous.low=Math.min(previous.low,price);bar=previous;
    }else{
      bar={time,open:previous.close,high:Math.max(previous.close,price),low:Math.min(previous.close,price),close:price,volume:0};
      bars.push(bar);newBar=true;
      if(bars.length>2000){rememberStochRsiWarmupBar(bars.shift());trimmed=true;}
    }
    if(chartType==="candles"&&candleSeries)candleSeries.update({time:bar.time,open:bar.open,high:bar.high,low:bar.low,close:bar.close});
    else if(lineSeries)lineSeries.update({time:bar.time,value:bar.close});
    if(volumeSeries)volumeSeries.update({time:bar.time,value:bar.volume||0,color:bar.close>=bar.open?"rgba(53,214,160,.28)":"rgba(255,113,134,.28)"});
    try{updateLiveOverlayAndStudies();}catch{}
    if(newBar&&visibleRange){
      const wasFollowing=visibleRange.to>=oldLastIndex-0.75;
      const shift=trimmed?-1:(wasFollowing?1:0);
      try{
        timeScale.setVisibleLogicalRange({
          from:Math.max(0,visibleRange.from+shift),
          to:Math.max(1,visibleRange.to+shift)
        });
      }catch{}
    }
    updateMarketRangeLevels();
  }
  function setBiQuoteState(label,ready=false){
    const node=$("biQuoteState");
    if(node){node.textContent=label;node.classList.toggle("ready",ready);}
  }
  function getBiQuoteSymbol(item){
    if(!item||item.type!=="forex")return null;
    const compact=String(item.pair||item.ticker||item.twelveDataSymbol||"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,6);
    return /^[A-Z]{6}$/.test(compact)?compact:null;
  }
  function scheduleBiQuoteReconnect(){
    if(biQuoteReconnectTimer||document.hidden)return;
    const delay=biQuoteRetryDelay;
    biQuoteRetryDelay=Math.min(30000,biQuoteRetryDelay*2);
    biQuoteReconnectTimer=setTimeout(()=>{
      biQuoteReconnectTimer=null;
      syncBiQuoteSubscriptions();
    },delay);
  }
  function loadBiQuoteSignalR(){
    if(window.signalR?.HubConnectionBuilder)return Promise.resolve(true);
    if(biQuoteSignalRPromise)return biQuoteSignalRPromise;
    biQuoteSignalRPromise=new Promise(resolve=>{
      const script=document.createElement("script");
      script.src=BIQUOTE_SIGNALR_CDN;
      script.async=true;
      script.onload=()=>{
        const loaded=!!window.signalR?.HubConnectionBuilder;
        if(!loaded)biQuoteSignalRPromise=null;
        resolve(loaded);
      };
      script.onerror=()=>{
        biQuoteSignalRPromise=null;
        setBiQuoteState("AKIŞ KÜTÜPHANESİ YÜKLENEMEDİ",false);
        resolve(false);
      };
      document.head.appendChild(script);
    });
    return biQuoteSignalRPromise;
  }
  async function updateBiQuoteSubscriptions(){
    const connection=biQuoteConnection;
    if(!connection||connection.state!==window.signalR?.HubConnectionState?.Connected)return;
    const wanted=new Set(biQuoteWantedSymbols);
    const remove=[...biQuoteSubscribedSymbols].filter(symbol=>!wanted.has(symbol));
    const add=[...wanted].filter(symbol=>!biQuoteSubscribedSymbols.has(symbol));
    if(remove.length){
      try{await connection.invoke("Unsubscribe",remove);remove.forEach(symbol=>biQuoteSubscribedSymbols.delete(symbol));}catch{}
    }
    if(add.length){
      try{
        await connection.invoke("Subscribe",add);
        add.forEach(symbol=>biQuoteSubscribedSymbols.add(symbol));
      }catch{
        // Isolate an unsupported pair so it cannot block the rest of the watchlist.
        for(const symbol of add){
          try{await connection.invoke("Subscribe",[symbol]);biQuoteSubscribedSymbols.add(symbol);}catch{}
        }
      }
    }
  }
  async function ensureBiQuoteConnection(){
    const state=biQuoteConnection?.state;
    if(state==="Connected")return true;
    if(biQuoteStartPromise)return biQuoteStartPromise;
    if(biQuoteConnection&&state!=="Disconnected")return false;
    const loaded=await loadBiQuoteSignalR();
    if(!loaded){scheduleBiQuoteReconnect();return false;}
    const currentState=biQuoteConnection?.state;
    if(currentState==="Connected")return true;
    if(biQuoteStartPromise)return biQuoteStartPromise;
    if(biQuoteConnection&&currentState!=="Disconnected")return false;
    const signalR=window.signalR;
    const connection=new signalR.HubConnectionBuilder()
      .withUrl(BIQUOTE_HUB)
      .withAutomaticReconnect([0,2000,5000,10000,30000])
      .configureLogging(signalR.LogLevel?.Warning??3)
      .build();
    biQuoteConnection=connection;
    connection.on("ReceiveTick",processBiQuoteTick);
    connection.onreconnecting(()=>{
      if(biQuoteConnection!==connection)return;
      biQuoteConnected=false;biQuoteSubscribedSymbols.clear();
      setBiQuoteState("YENİDEN BAĞLANIYOR",false);
      syncTwelveDataSubscriptions();
    });
    connection.onreconnected(async()=>{
      if(biQuoteConnection!==connection)return;
      biQuoteConnected=true;biQuoteRetryDelay=2000;biQuoteSubscribedSymbols.clear();
      setBiQuoteState("TICK AKIŞI BAĞLANDI",true);
      await updateBiQuoteSubscriptions();
      syncTwelveDataSubscriptions();
    });
    connection.onclose(()=>{
      if(biQuoteConnection!==connection)return;
      biQuoteConnection=null;biQuoteConnected=false;biQuoteSubscribedSymbols.clear();
      setBiQuoteState("BAĞLANTI KOPTU · YEDEK AKIŞ",false);
      syncTwelveDataSubscriptions();
      scheduleBiQuoteReconnect();
    });
    biQuoteStartPromise=(async()=>{
      try{
        await connection.start();
        if(biQuoteConnection!==connection)return false;
        biQuoteConnected=true;biQuoteRetryDelay=2000;
        setBiQuoteState("TICK AKIŞI BAĞLANDI",true);
        await updateBiQuoteSubscriptions();
        syncTwelveDataSubscriptions();
        return true;
      }catch(error){
        if(biQuoteConnection===connection)biQuoteConnection=null;
        biQuoteConnected=false;biQuoteSubscribedSymbols.clear();
        setBiQuoteState("BAĞLANAMADI · YEDEK AKIŞ",false);
        syncTwelveDataSubscriptions();
        scheduleBiQuoteReconnect();
        return false;
      }finally{
        biQuoteStartPromise=null;
      }
    })();
    return biQuoteStartPromise;
  }
  async function syncBiQuoteSubscriptions(){
    const ids=[activeSymbol,...watchlist];
    biQuoteWantedSymbols=[...new Set(ids.map(id=>getBiQuoteSymbol(instrument(id))).filter(Boolean))];
    if(!biQuoteWantedSymbols.length){
      setBiQuoteState("FOREX SEÇİLİNCE BAĞLANIR",false);
      if(biQuoteConnection)await updateBiQuoteSubscriptions();
      return;
    }
    if(!navigator.onLine&&nativeNetworkOnline!==true){setBiQuoteState("İNTERNET BEKLENİYOR",false);return;}
    setBiQuoteState(biQuoteConnected?"TICK AKIŞI BAĞLI":"BAĞLANIYOR",biQuoteConnected);
    const connected=await ensureBiQuoteConnection();
    if(connected){
      await updateBiQuoteSubscriptions();
      refreshActiveBiQuoteSnapshot();
    }
  }
  async function refreshActiveBiQuoteSnapshot(){
    const item=instrument(activeSymbol);
    const symbol=getBiQuoteSymbol(item);
    const connection=biQuoteConnection;
    if(!symbol||!connection||connection.state!==window.signalR?.HubConnectionState?.Connected||(!navigator.onLine&&nativeNetworkOnline!==true))return;
    const now=Date.now();
    if(biQuoteSnapshotBusy||now-biQuoteSnapshotRequestedAt<900)return;
    biQuoteSnapshotBusy=true;
    biQuoteSnapshotRequestedAt=now;
    const requestStartedAt=now,requestedInstrumentId=item.id;
    try{
      const tick=await connection.invoke("GetLatestTick",symbol);
      const newerPush=biQuoteLiveQuotes.get(requestedInstrumentId);
      if(newerPush&&newerPush.receivedAt>requestStartedAt)return;
      processBiQuoteTick(tick);
    }catch{
      // The push stream remains primary; a failed snapshot must not interrupt it.
    }finally{
      biQuoteSnapshotBusy=false;
    }
  }
  function processBiQuoteTick(tick){
    if(!tick||typeof tick!=="object")return;
    const symbol=String(tick.symbol??tick.Symbol??"").toUpperCase().replace(/[^A-Z]/g,"");
    const item=symbols.find(entry=>entry.type==="forex"&&getBiQuoteSymbol(entry)===symbol);
    const bid=Number(tick.bid??tick.Bid),ask=Number(tick.ask??tick.Ask);
    const rawMid=Number(tick.mid??tick.Mid);
    const price=Number.isFinite(rawMid)&&rawMid>0?rawMid:(bid>0&&ask>0?(bid+ask)/2:NaN);
    if(!item||!Number.isFinite(price)||price<=0)return;
    const parsedTime=Date.parse(tick.timestamp??tick.Timestamp??"");
    const tickTime=Number.isFinite(parsedTime)?Math.floor(parsedTime/1000):Math.floor(Date.now()/1000);
    const previous=biQuoteLiveQuotes.get(item.id);
    if(previous?.tickTime&&tickTime<previous.tickTime)return;
    if(previous&&previous.tickTime===tickTime&&Number(previous.lastPrice)===price)return;
    const base=twelveDataBaseQuotes.get(item.id)||{};
    const old=previous||{};
    const providerChange=Number(tick.dayDiffPercent??tick.DayDiffPercent);
    const referencePrice=Number(base.lastPrice),referenceChange=Number(base.priceChangePercent);
    const previousClose=Number.isFinite(referencePrice)&&Number.isFinite(referenceChange)&&referenceChange>-100?referencePrice/(1+referenceChange/100):NaN;
    const fallbackChange=Number.isFinite(previousClose)&&previousClose!==0?((price/previousClose)-1)*100:Number(old.priceChangePercent??base.priceChangePercent)||0;
    const high=Number(tick.high??tick.High),low=Number(tick.low??tick.Low);
    const quote={
      ...base,...old,lastPrice:String(price),
      highPrice:Number.isFinite(high)&&high>0?high:(base.highPrice??old.highPrice),
      lowPrice:Number.isFinite(low)&&low>0?low:(base.lowPrice??old.lowPrice),
      priceChangePercent:Number.isFinite(providerChange)?providerChange:fallbackChange,
      bid:Number.isFinite(bid)?bid:undefined,ask:Number.isFinite(ask)?ask:undefined,
      spread:Number(tick.spread??tick.Spread),source:"BiQuote · MT5",
      receivedAt:Date.now(),tickTime,biQuoteLive:true
    };
    biQuoteLiveQuotes.set(item.id,quote);
    updateWatchlistQuoteRow(item,quote);
    if(item.id===activeSymbol){
      renderInstrumentHeader(item,quote,bars[bars.length-1]||null);
      $("chartSource").textContent="BiQuote · MT5 TICK";
      $("dataDelay").textContent="Forex · MT5 aracı kurum fiyat akışı · tick geldikçe";
      $("lastUpdate").textContent="Canlı tick · "+fmtTime();
      $("chartOverlay").hidden=true;
      setStatus("FOREX · BİQUOTE MT5 TICK","good");
      updateExternalLiveBar(item,price,tickTime);
    }
  }
  function processTwelveDataMessage(message){
    if(!message||typeof message!=="object")return;
    if(message.status==="error"){
      twelveDataAuthFailed=true;setTwelveDataState("ANAHTAR / PLAN HATASI",false);
      try{twelveDataSocket?.close();}catch{}return;
    }
    if(message.event==="subscribe-status"){
      const failed=Array.isArray(message.fails)?message.fails:[];
      if(failed.length){
        const names=failed.map(entry=>entry.symbol||entry).filter(Boolean).join(", ");
        setTwelveDataState("BAZI SEMBOLLER PLAN DIŞI",false);
        setSettingsMessage("Twelve Data bu bağlantıda şu sembolleri kabul etmedi: "+names+". Bu semboller için plan/veri erişimini kontrol et.");
      }
      return;
    }
    if(message.event!=="price")return;
    const symbol=String(message.symbol||"").toUpperCase(),item=symbols.find(entry=>entry.twelveDataSymbol===symbol),price=Number(message.price);
    if(!item||!Number.isFinite(price))return;
    const fastForex=biQuoteLiveQuotes.get(item.id);
    if(item.type==="forex"&&fastForex&&Date.now()-fastForex.receivedAt<45000)return;
    const base=twelveDataBaseQuotes.get(item.id)||{},old=twelveDataLiveQuotes.get(item.id)||{};
    const referencePrice=Number(base.lastPrice),referenceChange=Number(base.priceChangePercent);
    const previousClose=Number.isFinite(referencePrice)&&Number.isFinite(referenceChange)&&referenceChange>-100?referencePrice/(1+referenceChange/100):NaN;
    const change=Number.isFinite(previousClose)&&previousClose!==0?((price/previousClose)-1)*100:Number(old.priceChangePercent??base.priceChangePercent)||0;
    const volume=Number(message.day_volume);
    const quote={...base,...old,lastPrice:String(price),priceChangePercent:change,volume:Number.isFinite(volume)?volume:(base.volume??old.volume),receivedAt:Date.now(),twelveDataLive:true};
    twelveDataLiveQuotes.set(item.id,quote);updateWatchlistQuoteRow(item,quote);setTwelveDataState("CANLI TICK ALINIYOR",true);
    if(item.id===activeSymbol){
      renderInstrumentHeader(item,quote,bars[bars.length-1]||null);
      $("chartSource").textContent="Twelve Data · CANLI";
      $("dataDelay").textContent=item.type==="forex"?"Forex · Twelve Data WebSocket fiyat akışı":"ABD hisse senedi · Twelve Data WebSocket fiyat akışı";
      $("lastUpdate").textContent="Canlı fiyat · "+fmtTime();
      $("chartOverlay").hidden=true;
      setStatus(item.type==="forex"?"FOREX · TWELVE DATA CANLI":"ABD HİSSE · TWELVE DATA CANLI","good");
      const rawTime=Number(message.timestamp),timestamp=Number.isFinite(rawTime)?(rawTime>1e12?Math.floor(rawTime/1000):Math.floor(rawTime)):Math.floor(Date.now()/1000);
      updateExternalLiveBar(item,price,timestamp);
    }
  }
  function connectTwelveDataSocket(){
    const key=getTwelveDataKey();
    if(!key||!twelveDataWantedSymbols.length||twelveDataSocket||!window.WebSocket||twelveDataAuthFailed)return;
    let socket;try{socket=new WebSocket(TWELVE_DATA_WS+"?apikey="+encodeURIComponent(key));}catch{scheduleTwelveDataReconnect();return;}
    twelveDataSocket=socket;
    socket.onopen=()=>{
      if(twelveDataSocket!==socket)return;
      twelveDataRetryDelay=1000;
      try{socket.send(JSON.stringify({action:"subscribe",params:{symbols:twelveDataWantedSymbols.join(",")}}));}catch{}
      clearInterval(twelveDataHeartbeatTimer);
      twelveDataHeartbeatTimer=setInterval(()=>{if(socket.readyState===window.WebSocket.OPEN){try{socket.send(JSON.stringify({action:"heartbeat"}));}catch{}}},10000);
      setTwelveDataState("BAĞLANDI · FİYAT AKIŞI BEKLENİYOR",true);
    };
    socket.onmessage=event=>{
      if(twelveDataSocket!==socket)return;
      let message;try{message=JSON.parse(event.data);}catch{return;}
      if(Array.isArray(message))message.forEach(processTwelveDataMessage);else processTwelveDataMessage(message);
    };
    socket.onerror=()=>{try{socket.close();}catch{}};
    socket.onclose=()=>{
      if(twelveDataSocket!==socket)return;
      twelveDataSocket=null;clearInterval(twelveDataHeartbeatTimer);twelveDataHeartbeatTimer=null;
      if(!twelveDataAuthFailed){setTwelveDataState("YENİDEN BAĞLANIYOR",false);scheduleTwelveDataReconnect();}
    };
  }
  function syncTwelveDataSubscriptions(){
    const key=getTwelveDataKey(),ids=[activeSymbol,...watchlist];
    const wanted=[...new Set(ids.map(id=>instrument(id)).filter(item=>item?.twelveDataSymbol&&(item.marketGroup==="usa"||item.type==="forex")).map(item=>item.twelveDataSymbol))].slice(0,8);
    const signature=wanted.join(",");twelveDataWantedSymbols=wanted;
    if(!key||!signature){
      clearTimeout(twelveDataReconnectTimer);twelveDataReconnectTimer=null;clearInterval(twelveDataHeartbeatTimer);twelveDataHeartbeatTimer=null;
      const socket=twelveDataSocket;twelveDataSocket=null;twelveDataSubscriptionSignature="";
      if(socket){socket.onclose=null;try{socket.close(1000,"Twelve Data stream stopped");}catch{}}
      setTwelveDataState(key?"ABD hissesi / Forex seçilmedi":"AYARLANMADI",false);return;
    }
    if(signature===twelveDataSubscriptionSignature&&twelveDataSocket)return;
    twelveDataSubscriptionSignature=signature;
    if(twelveDataSocket){const old=twelveDataSocket;twelveDataSocket=null;old.onclose=null;try{old.close(1000,"subscription update");}catch{}}
    clearTimeout(twelveDataReconnectTimer);twelveDataReconnectTimer=null;connectTwelveDataSocket();
  }
  function saveTwelveDataKey(){
    const key=$("twelveDataApiKey").value.trim();
    if(!key){setSettingsMessage("Twelve Data API anahtarını gir.",true);return;}
    try{localStorage.setItem(TWELVE_DATA_KEY,key);}catch{setSettingsMessage("API anahtarı bu telefona kaydedilemedi.",true);return;}
    twelveDataAuthFailed=false;twelveDataSubscriptionSignature="";
    setTwelveDataState("BAĞLANIYOR",false);
    setSettingsMessage("Twelve Data anahtarı bu cihaza kaydedildi. ABD hisseleri ve BiQuote bağlantısı yoksa Forex yedek akışı başlatılıyor.");
    syncTwelveDataSubscriptions();syncBiQuoteSubscriptions();
  }

  function marketDelayDescription(item){
    if(item.marketGroup==="japan")return item.exchange==="NIKKEI"?"Nikkei · Yahoo Finance yaklaşık 30 dk gecikmeli":"Tokyo · Yahoo Finance yaklaşık 20 dk gecikmeli";
    if(item.marketGroup==="germany")return "Xetra / DAX · Yahoo Finance yaklaşık 15 dk gecikmeli";
    if(item.marketGroup==="usa")return "ABD piyasası · Yahoo Finance; gerçek zamanlılık borsa ve lisansa göre değişir";
    return "Yahoo Finance · veri gecikmesi sembole göre değişebilir";
  }
  function marketStatusLabel(item){
    if(item.type==="stock")return item.marketGroup==="japan"?"JAPONYA · GECİKMELİ":item.marketGroup==="germany"?"ALMANYA · GECİKMELİ":"ABD HİSSE";
    if(item.type==="index")return item.marketGroup==="japan"?"JAPONYA ENDEKS":item.marketGroup==="germany"?"DAX · YAHOO":"ABD ENDEKS";
    return item.type==="bist"?"BIST · YAHOO GECİKMELİ":item.type==="gold"?"GRAM ALTIN · HESAPLANAN REFERANS":item.type==="forex"?"FOREX · YAHOO":item.type==="commodity"?"EMTİA · YAHOO":item.provider==="binanceFutures"?"KRİPTO VADELİ · AKTİF":item.provider?.startsWith("okx")?"OKX · AKTİF":"KRİPTO · AKTİF";
  }

  function marketProviderLabel(item){
    if(item.provider?.startsWith("binance")||item.exchange==="BINANCE"||item.exchange==="BINANCE PERP")return "Binance";
    if(item.provider?.startsWith("okx"))return "OKX";
    if(item.provider==="yahoo"||["bist","gold","forex","commodity","index","stock"].includes(item.type))return "Yahoo Finance";
    return item.exchange||"";
  }
  function marketDisplayTicker(item){
    if(item.type!=="crypto"||!item.pair)return item.ticker;
    const pair=String(item.pair).replace(/-SWAP$/,"").replace(/-/g,"");
    const currency=item.currency||"";
    return currency&&pair.endsWith(currency)&&pair.length>currency.length
      ?pair.slice(0,-currency.length)+"/"+currency:item.ticker;
  }
  function renderInstrumentHeader(item,quote,lastBar) {
    $("instrumentAvatar").textContent=item.ticker.slice(0,2);
    $("instrumentLabel").textContent=item.type==="bist"?"BORSA İSTANBUL · HİSSE":item.type==="gold"?"ALTIN · HESAPLANAN GRAM/TL REFERANSI":item.type==="forex"?"FOREX · DÖVİZ PARİTESİ":item.type==="commodity"?"EMTİA · VADELİ KONTRAT":item.type==="stock"?(item.marketGroup==="japan"?"JAPONYA · HİSSE":item.marketGroup==="germany"?"ALMANYA · HİSSE":"ABD · HİSSE"):item.type==="index"?(item.marketGroup==="japan"?"JAPONYA · ENDEKS":item.marketGroup==="germany"?"ALMANYA · ENDEKS":item.marketGroup==="usa-bonds"?"ABD · TAHVİL GETİRİSİ":"ABD · ENDEKS"):"KRİPTO · "+marketProviderLabel(item).toLocaleUpperCase("tr-TR");
    $("instrumentName").textContent=item.name;
    $("exchangeBadge").textContent=item.exchange;
    $("chartTicker").textContent=marketDisplayTicker(item);
    $("chartSource").textContent=marketProviderLabel(item);
    const price = item.type==="bist" && quote?.price!=null ? Number(quote.price) :
      quote?.lastPrice!=null ? Number(quote.lastPrice) : lastBar?.close;
    $("lastPrice").textContent=Number.isFinite(price)?fmtPrice(price,item.decimals):"—";
    const change = item.type==="bist" && quote?.changePercent!=null ? Number(quote.changePercent) :
      quote?.priceChangePercent!=null ? Number(quote.priceChangePercent) :
      (bars.length>1?((bars[bars.length-1].close/bars[bars.length-2].close)-1)*100:null);
    $("priceChange").textContent=Number.isFinite(change)?(change>=0?"+":"")+change.toFixed(2)+"%":"—";
    $("priceChange").className="quote-change"+(change>0?" up":change<0?" down":"");
    const hi = quote?.dayHigh ?? quote?.highPrice ?? quote?.high ?? lastBar?.high;
    const lo = quote?.dayLow ?? quote?.lowPrice ?? quote?.low ?? lastBar?.low;
    const vol = quote?.quoteVolume ?? quote?.volume24h ?? quote?.volume;
    $("dayHigh").textContent=Number.isFinite(Number(hi))?fmtPrice(Number(hi),item.decimals):"—";
    $("dayLow").textContent=Number.isFinite(Number(lo))?fmtPrice(Number(lo),item.decimals):"—";
    $("dayVolume").textContent=Number.isFinite(Number(vol))?fmtCompact(Number(vol)):"—";
    $("volumeCurrency").textContent=quote?.volumeCurrency||(item.type==="crypto"?item.currency||"":"");
    $("favoriteButton").classList.toggle("active",watchlist.includes(item.id));
    $("favoriteButton").textContent=watchlist.includes(item.id)?"★":"☆";
    document.title=item.ticker+" | EMREBARTIN Piyasa İzleyici";
  }

  function filteredWatchlistIds(){
    return watchlist.filter(id=>{
      const item=instrument(id);if(!item)return false;
      return activeFilter==="all"||
        (activeFilter==="bist"&&item.type==="bist")||
        (activeFilter==="crypto"&&item.type==="crypto")||
        (activeFilter==="gold"&&item.type==="gold")||
        (activeFilter==="forex"&&item.type==="forex")||
        (activeFilter==="commodity"&&item.type==="commodity")||
        (activeFilter==="index"&&item.type==="index")||
        (activeFilter==="usa"&&(item.marketGroup==="usa"||item.marketGroup==="usa-bonds"))||
        (activeFilter==="japan"&&item.marketGroup==="japan")||
        (activeFilter==="germany"&&item.marketGroup==="germany");
    });
  }
  function moveWatchlistItem(id,delta){
    const visible=filteredWatchlistIds(),from=visible.indexOf(id),to=from+delta;
    if(from<0||to<0||to>=visible.length)return;
    const next=visible.slice(),[moved]=next.splice(from,1);next.splice(to,0,moved);
    const visibleSet=new Set(visible);let index=0;
    watchlist=watchlist.map(current=>visibleSet.has(current)?next[index++]:current);
    saveWatchlist();updateWatchlist();toast("İzleme listesi sırası kaydedildi.");
  }
  function exportWatchlistBackup(){
    const payload={format:"bybora-watchlist",version:1,exportedAt:new Date().toISOString(),items:watchlist.map(id=>instrument(id)).filter(Boolean).map(item=>({id:item.id,ticker:item.ticker,name:item.name,exchange:item.exchange,type:item.type,provider:item.provider,pair:item.pair,currency:item.currency,decimals:item.decimals,baseAsset:item.baseAsset,quoteAsset:item.quoteAsset}))};
    if(!window.ByboraNative?.saveWatchlistFile){toast("Android dosya kaydetme desteği bulunamadı.");return;}
    window.ByboraNative.saveWatchlistFile(JSON.stringify(payload,null,2));
  }
  function importWatchlistBackup(){
    if(!window.ByboraNative?.openWatchlistFile){toast("Android dosya açma desteği bulunamadı.");return;}
    window.ByboraNative.openWatchlistFile();
  }
  function handleWatchlistImport(jsonText){
    try{
      const payload=JSON.parse(String(jsonText||""));
      const items=Array.isArray(payload)?payload:(Array.isArray(payload?.items)?payload.items:null);
      if(!items||!items.length)throw new Error("Dosyada izleme listesi bulunamadı.");
      const ids=[];
      for(const entry of items){
        const id=typeof entry==="string"?entry:entry?.id;
        if(!id||typeof id!=="string")continue;
        if(typeof entry==="object")registerMarketSymbols([{...entry,id}]);
        if(ensureInstrument(id,typeof entry==="object"?entry:null))ids.push(id);
      }
      const next=[...new Set(ids)];
      if(!next.length)throw new Error("Dosyadaki semboller tanınmadı.");
      watchlist=next;saveWatchlist();activeFilter="all";
      document.querySelectorAll("[data-watch-filter]").forEach(b=>b.classList.toggle("active",b.dataset.watchFilter==="all"));
      updateWatchlist();toast(next.length+" sembol içe aktarıldı.");
    }catch(error){toast(error.message||"İzleme listesi dosyası okunamadı.");}
  }

  function exportWorkspacesBackup(){
    if(activeWorkspaceId)saveActiveWorkspace();
    const ids=[...new Set([...Object.keys(workspacesBySymbol),...watchlist,activeSymbol])];
    const metadata=ids.map(id=>{
      const item=instrument(id)||ensureInstrument(id);
      return item?{id:item.id,ticker:item.ticker,name:item.name,exchange:item.exchange,type:item.type,provider:item.provider,pair:item.pair,currency:item.currency,decimals:item.decimals,marketGroup:item.marketGroup,twelveDataSymbol:item.twelveDataSymbol}:null;
    }).filter(Boolean);
    const payload={
      format:"BYBORA_MARKET_DESK_WORKSPACES",version:1,
      exportedAt:new Date().toISOString(),symbols:metadata,
      workspaces:JSON.parse(JSON.stringify(workspacesBySymbol))
    };
    if(!window.ByboraNative?.saveWorkspaceFile){toast("Android çalışma alanı dosya kaydetme desteği bulunamadı.");return;}
    window.ByboraNative.saveWorkspaceFile(JSON.stringify(payload,null,2));
  }
  function importWorkspacesBackup(){
    if(!window.ByboraNative?.openWorkspaceFile){toast("Android çalışma alanı dosya açma desteği bulunamadı.");return;}
    window.ByboraNative.openWorkspaceFile();
  }
  function handleWorkspaceImport(jsonText){
    try{
      const payload=JSON.parse(String(jsonText||""));
      if(payload?.format!=="BYBORA_MARKET_DESK_WORKSPACES"||!payload.workspaces||typeof payload.workspaces!=="object"||Array.isArray(payload.workspaces)){
        throw new Error("Dosya geçerli bir BYBORA çalışma alanı yedeği değil.");
      }
      if(Array.isArray(payload.symbols)){
        for(const meta of payload.symbols){
          if(meta&&typeof meta.id==="string")registerMarketSymbols([{...meta}]);
        }
      }
      let imported=0;
      const next={...workspacesBySymbol};
      for(const [symbol,list] of Object.entries(payload.workspaces)){
        if(!Array.isArray(list)||!symbol||!ensureInstrument(symbol))continue;
        const current=Array.isArray(next[symbol])?next[symbol]:[];
        const byId=new Map(current.filter(w=>w&&typeof w.id==="string").map(w=>[w.id,w]));
        for(const raw of list){
          if(!raw||typeof raw!=="object"||typeof raw.id!=="string"||!raw.id)continue;
          const interval=intervals.includes(raw.interval)?raw.interval:"15m";
          const clean={
            ...raw,id:raw.id.slice(0,100),
            number:Math.max(1,Number(raw.number)||byId.size+1),
            name:String(raw.name||("Çalışma Alanı ("+(byId.size+1)+")")).slice(0,36),
            symbol,interval,chartType:raw.chartType==="line"?"line":"candles",
            drawings:Array.isArray(raw.drawings)?raw.drawings.slice(0,300):[],
            createdAt:Number(raw.createdAt)||Date.now(),updatedAt:Number(raw.updatedAt)||Date.now()
          };
          byId.set(clean.id,clean);imported++;
        }
        next[symbol]=[...byId.values()].slice(-40);
      }
      if(!imported)throw new Error("Dosyada içe aktarılabilecek çalışma alanı bulunamadı.");
      workspacesBySymbol=next;saveWorkspaceIndex();renderWorkspaceNav();
      if(activeWorkspaceId&&activeWorkspace())openWorkspace(activeWorkspaceId);
      else if(activeWorkspaceId){activeWorkspaceId=null;showRawChart();}
      toast(imported+" çalışma alanı içe aktarıldı.");
    }catch(error){toast(error.message||"Çalışma alanı dosyası okunamadı.");}
  }

  function loadWorkspaces(){
    try{
      const stored=JSON.parse(localStorage.getItem(WORKSPACES_KEY)||"{}");
      if(!stored||typeof stored!=="object"||Array.isArray(stored))return {};
      let changed=false;
      for(const [symbol,list] of Object.entries(stored)){
        if(!Array.isArray(list)){delete stored[symbol];changed=true;continue;}
        const clean=[],seenIds=new Set();
        list.forEach((workspace,index)=>{
          if(!workspace||typeof workspace!=="object"||typeof workspace.id!=="string"||!workspace.id||seenIds.has(workspace.id)){
            changed=true;return;
          }
          seenIds.add(workspace.id);
          const oldName=String(workspace.name||"");
          const match=oldName.match(/Çalışma Alan(?:ım|ı)\s*\((\d+)\)/i);
          const parsed=Number(match?.[1]);
          const number=Number.isSafeInteger(Number(workspace.number))&&Number(workspace.number)>0
            ?Number(workspace.number):(Number.isSafeInteger(parsed)&&parsed>0?parsed:index+1);
          if(workspace.number!==number){workspace.number=number;changed=true;}
          if(!oldName||/^Çalışma Alanım\s*\(/i.test(oldName)){
            workspace.name="Çalışma Alanı ("+number+")";changed=true;
          }
          clean.push(workspace);
        });
        if(clean.length!==list.length)changed=true;
        stored[symbol]=clean;
      }
      if(changed)localStorage.setItem(WORKSPACES_KEY,JSON.stringify(stored));
      return stored;
    }catch{return {};}
  }
  let workspacesBySymbol=loadWorkspaces();
  let activeWorkspaceId=null,workspaceChart=null,workspacePriceSeries=null,workspaceVolumeSeries=null;
  let workspaceChartType="candles",workspaceBars=[],workspaceDrawingMode=null,workspaceFirstPoint=null,workspaceDrawings=[],workspaceRuntime=[];
  let workspaceInterval="15m",workspaceLoadBusy=false,workspaceLoadGeneration=0,workspaceLoadedInterval=null,workspaceLoadedWorkspaceId=null;
  let workspaceDraftPoints=[],workspaceDrag=null,workspaceCreateGesture=null,workspaceDraftDrawing=null,workspaceSelectedDrawingIndex=-1,workspaceOverlayResizeObserver=null;
  function saveWorkspaceIndex(){try{localStorage.setItem(WORKSPACES_KEY,JSON.stringify(workspacesBySymbol));}catch{}}
  function symbolWorkspaces(symbol=activeSymbol){return Array.isArray(workspacesBySymbol[symbol])?workspacesBySymbol[symbol]:[];}
  function activeWorkspace(){return symbolWorkspaces().find(w=>w.id===activeWorkspaceId)||null;}
  function workspaceDisplayName(workspace,index=0){
    const name=String(workspace?.name||"").trim();
    return name||"Çalışma Alanı ("+(Number(workspace?.number)||index+1)+")";
  }
  function nextWorkspaceNumber(list){
    return list.reduce((max,workspace,index)=>{
      const match=String(workspace?.name||"").match(/Çalışma Alan(?:ım|ı)\s*\((\d+)\)/i);
      const number=Number(workspace?.number)||Number(match?.[1])||index+1;
      return Math.max(max,number);
    },0)+1;
  }
  function renderWorkspaceNav(){
    const host=$("workspaceTabs");if(!host)return;host.innerHTML="";
    const list=symbolWorkspaces();
    list.forEach((workspace,index)=>{
      const label=workspaceDisplayName(workspace,index);
      if(workspace.name!==label)workspace.name=label;
      const button=document.createElement("button");button.type="button";button.className="chart-mode-tab"+(workspace.id===activeWorkspaceId?" active":"");
      button.textContent=label;button.title=label;
      button.addEventListener("click",()=>openWorkspace(workspace.id));host.appendChild(button);
    });
    $("rawChartMode").classList.toggle("active",!activeWorkspaceId);
    const createButton=$("createWorkspaceButton");
    createButton.textContent="Çalışma Alanı Oluştur";
    createButton.hidden=false;
    if(activeWorkspaceId){
      const ws=activeWorkspace(),index=list.findIndex(item=>item.id===activeWorkspaceId);
      $("workspaceTitle").textContent=ws?workspaceDisplayName(ws,index):"Çalışma Alanı";
    }
  }
  function openWorkspaceRename(){
    const workspace=activeWorkspace();if(!workspace)return;
    $("workspaceNameInput").value=workspace.name||workspaceDisplayName(workspace);
    $("workspaceTitleEdit").hidden=true;
    $("workspaceRenameForm").hidden=false;
    $("workspaceNameInput").focus();$("workspaceNameInput").select();
  }
  function closeWorkspaceRename(){
    $("workspaceRenameForm").hidden=true;
    $("workspaceTitleEdit").hidden=false;
  }
  function commitWorkspaceRename(event){
    event.preventDefault();
    const workspace=activeWorkspace();if(!workspace)return;
    const name=$("workspaceNameInput").value.trim().slice(0,36);
    if(!name){toast("Çalışma alanı adı boş bırakılamaz.");$("workspaceNameInput").focus();return;}
    workspace.name=name;workspace.updatedAt=Date.now();
    saveWorkspaceIndex();closeWorkspaceRename();renderWorkspaceNav();
    toast("Çalışma alanı adı güncellendi.");
  }
  function createWorkspace(){
    const list=symbolWorkspaces();
    const id="ws-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,7);
    const number=nextWorkspaceNumber(list);
    const workspace={id,number,name:"Çalışma Alanı ("+number+")",symbol:activeSymbol,interval:activeInterval,chartType:"candles",drawings:[],createdAt:Date.now(),updatedAt:Date.now()};
    workspaceDraftPoints=[];workspaceSelectedDrawingIndex=-1;workspaceDrag=null;
    workspacesBySymbol[activeSymbol]=[...list,workspace];saveWorkspaceIndex();renderWorkspaceNav();openWorkspace(id);
  }
  function showRawChart(){
    workspaceLoadGeneration++;
    if(activeWorkspaceId)saveActiveWorkspace();
    closeWorkspaceRename();
    activeWorkspaceId=null;workspaceDrawingMode=null;workspaceFirstPoint=null;workspaceDraftPoints=[];workspaceDraftDrawing=null;workspaceCreateGesture=null;
    const drawingOverlay=$("workspaceDrawingOverlay");if(drawingOverlay)drawingOverlay.classList.remove("drawing-enabled");
    $("workspacePanel").hidden=true;$("rawChartView").hidden=false;
    renderWorkspaceNav();
    if(chart){const host=$("priceChart");setTimeout(()=>{try{chart.resize(host.clientWidth,host.clientHeight);}catch{}},80);}
  }
  async function openWorkspace(id){
    const workspace=symbolWorkspaces().find(w=>w.id===id);if(!workspace)return;
    if(activeWorkspaceId&&activeWorkspaceId!==id)saveActiveWorkspace();
    closeWorkspaceRename();
    activeWorkspaceId=id;workspaceInterval=workspace.interval||activeInterval;workspaceChartType=workspace.chartType||"candles";
    workspaceDrawings=Array.isArray(workspace.drawings)?workspace.drawings.map(x=>({...x})):[];workspaceDrawingMode=null;workspaceFirstPoint=null;workspaceDraftPoints=[];workspaceDraftDrawing=null;workspaceCreateGesture=null;workspaceSelectedDrawingIndex=-1;workspaceDrag=null;
    const overlay=$("workspaceDrawingOverlay");if(overlay)overlay.classList.remove("drawing-enabled");
    $("rawChartView").hidden=true;$("workspacePanel").hidden=false;
    $("workspaceTitle").textContent=workspace.name;
    document.querySelectorAll("[data-workspace-interval]").forEach(b=>b.classList.toggle("active",b.dataset.workspaceInterval===workspaceInterval));
    document.querySelectorAll("[data-workspace-chart-type]").forEach(b=>b.classList.toggle("active",b.dataset.workspaceChartType===workspaceChartType));
    renderWorkspaceNav();renderWorkspaceDrawingList();
    await loadWorkspaceChart();
  }
  function saveActiveWorkspace(){
    const workspace=activeWorkspace();if(!workspace)return;
    workspace.interval=workspaceInterval;workspace.chartType=workspaceChartType;
    workspace.drawings=workspaceDrawings.map(d=>JSON.parse(JSON.stringify(d)));
    workspace.updatedAt=Date.now();saveWorkspaceIndex();renderWorkspaceNav();
  }
  function closeActiveWorkspace(){
    saveActiveWorkspace();showRawChart();toast("Ham grafik görünümüne dönüldü.");
  }
  function deleteActiveWorkspace(){
    const workspace=activeWorkspace();if(!workspace)return;
    workspaceLoadGeneration++;
    const accepted=window.confirm('"'+workspace.name+'" çalışma alanı ve içindeki çizimler kalıcı olarak silinsin mi?');
    if(!accepted)return;
    workspacesBySymbol[activeSymbol]=symbolWorkspaces().filter(item=>item.id!==workspace.id);
    saveWorkspaceIndex();activeWorkspaceId=null;workspaceDraftPoints=[];workspaceDrag=null;workspaceSelectedDrawingIndex=-1;workspaceDrawingMode=null;
    destroyWorkspaceDrawingRuntime();$("workspacePanel").hidden=true;$("rawChartView").hidden=false;renderWorkspaceNav();
    if(chart){const host=$("priceChart");setTimeout(()=>{try{chart.resize(host.clientWidth,host.clientHeight);}catch{}},80);}
    toast(workspace.name+" silindi.");
  }
  function destroyWorkspaceDrawingRuntime(){
    workspaceRuntime=[];
    const overlay=$("workspaceDrawingOverlay");if(overlay)overlay.innerHTML="";
  }
  function ensureWorkspaceChart(){
    if(workspaceChart)return;
    if(!window.LightweightCharts)throw new Error("Grafik kütüphanesi yüklenemedi.");
    const L=window.LightweightCharts,host=$("workspacePriceChart"),overlay=$("workspaceDrawingOverlay");
    const compactViewport=window.matchMedia("(max-width:760px)").matches;
    workspaceChart=L.createChart(host,{
      autoSize:true,
      layout:{background:{type:L.ColorType.Solid,color:"#070a0f"},textColor:"#91a3ba",fontFamily:"DM Sans,sans-serif",fontSize:compactViewport?8:10},
      grid:{vertLines:{color:"rgba(132,157,188,.065)"},horzLines:{color:"rgba(132,157,188,.085)"}},
      crosshair:{mode:L.CrosshairMode.Normal,vertLine:{color:"rgba(113,177,221,.38)",width:1,style:L.LineStyle.Dashed,labelBackgroundColor:"#25435f"},horzLine:{color:"rgba(113,177,221,.38)",width:1,style:L.LineStyle.Dashed,labelBackgroundColor:"#25435f"}},
      rightPriceScale:{borderColor:"rgba(145,170,199,.18)",autoScale:true,minimumWidth:compactViewport?54:66,scaleMargins:{top:.02,bottom:.03}},
      timeScale:{borderColor:"rgba(145,170,199,.18)",timeVisible:true,secondsVisible:false,rightOffset:0,barSpacing:11,minBarSpacing:.5,fixLeftEdge:false,fixRightEdge:false,tickMarkFormatter:chartTimeAxisTickFormatter},
      localization:{locale:"tr-TR",timeFormatter:chartCrosshairTimeFormatter}
    });
    workspaceChart.timeScale().subscribeVisibleLogicalRangeChange(()=>{refreshWorkspacePriceScale();renderWorkspaceDrawingOverlay();});
    if(overlay){
      overlay.addEventListener("pointerdown",startWorkspaceDrawingPointer);
      overlay.addEventListener("pointermove",moveWorkspaceDrawingPointer);
      overlay.addEventListener("pointerup",finishWorkspaceDrawingPointer);
      overlay.addEventListener("pointercancel",finishWorkspaceDrawingPointer);
    }
    const container=$("workspaceChartContainer");
    if(container){
      container.addEventListener("dblclick",event=>{
        const rect=container.getBoundingClientRect();
        if(event.clientX>=rect.right-88)refreshWorkspacePriceScale();
      });
    }
    if(container&&window.ResizeObserver){
      workspaceOverlayResizeObserver=new ResizeObserver(()=>renderWorkspaceDrawingOverlay());
      workspaceOverlayResizeObserver.observe(container);
    }
  }
  function createWorkspacePriceSeries(){
    const L=window.LightweightCharts,item=instrument(activeWorkspace()?.symbol||activeSymbol),last=workspaceBars[workspaceBars.length-1]?.close;
    const precision=chartPriceDecimals(item,last),priceFormat={type:"price",precision,minMove:Math.pow(10,-precision)};
    if(workspacePriceSeries){workspaceChart.removeSeries(workspacePriceSeries);workspacePriceSeries=null;}
    if(workspaceVolumeSeries){workspaceChart.removeSeries(workspaceVolumeSeries);workspaceVolumeSeries=null;}
    const drawingAwareAutoscale=original=>{
      const base=original(),drawingBounds=workspaceVisibleDrawingPriceBounds();
      if(!drawingBounds)return base;
      const baseMin=base?.priceRange?.minValue,baseMax=base?.priceRange?.maxValue;
      const min=Math.min(Number.isFinite(baseMin)?baseMin:drawingBounds.min,drawingBounds.min);
      const max=Math.max(Number.isFinite(baseMax)?baseMax:drawingBounds.max,drawingBounds.max);
      const padding=(max-min)*.012||Math.max(Math.abs(max)*.0005,1e-8);
      return {priceRange:{minValue:min-padding,maxValue:max+padding},...(base?.margins?{margins:base.margins}:{})};
    };
    workspacePriceSeries=workspaceChart.addSeries(workspaceChartType==="candles"?L.CandlestickSeries:L.LineSeries,
      workspaceChartType==="candles"
      ?{upColor:"#169b78",downColor:"#d94f64",borderUpColor:"#0e8065",borderDownColor:"#b93f54",wickUpColor:"#0e8065",wickDownColor:"#b93f54",priceFormat,priceLineVisible:true,lastValueVisible:true,autoscaleInfoProvider:drawingAwareAutoscale}
      :{color:"#55c9e8",lineWidth:2,priceFormat,priceLineVisible:true,lastValueVisible:true,crosshairMarkerVisible:true,autoscaleInfoProvider:drawingAwareAutoscale});
    if(workspaceChartType==="candles")workspacePriceSeries.setData(workspaceBars);
    else workspacePriceSeries.setData(workspaceBars.map(b=>({time:b.time,value:b.close})));
    workspaceVolumeSeries=workspaceChart.addSeries(L.HistogramSeries,{priceFormat:{type:"volume"},priceScaleId:"volume",lastValueVisible:false,priceLineVisible:false});
    workspaceVolumeSeries.priceScale().applyOptions({scaleMargins:{top:.82,bottom:0},visible:false});
    workspaceVolumeSeries.setData(workspaceBars.map(b=>({time:b.time,value:b.volume||0,color:b.close>=b.open?"rgba(53,214,160,.28)":"rgba(255,113,134,.28)"})));
    refreshWorkspacePriceScale();
  }
  function workspaceVisibleDrawingPriceBounds(){
    if(!workspaceChart||!workspaceBars.length||!workspaceDrawings.length)return null;
    const logical=workspaceChart.timeScale().getVisibleLogicalRange();
    const fromIndex=Math.max(0,Math.min(workspaceBars.length-1,Math.floor(logical?.from??0)));
    const toIndex=Math.max(fromIndex,Math.min(workspaceBars.length-1,Math.ceil(logical?.to??(workspaceBars.length-1))));
    const visibleStart=workspaceTimeNumber(workspaceBars[fromIndex].time);
    const visibleEnd=workspaceTimeNumber(workspaceBars[toIndex].time);
    if(!Number.isFinite(visibleStart)||!Number.isFinite(visibleEnd))return null;
    let min=Infinity,max=-Infinity;
    const add=value=>{const price=Number(value);if(Number.isFinite(price)){min=Math.min(min,price);max=Math.max(max,price);}};
    const addSegment=(first,second)=>{
      if(!first||!second)return;
      const t1=workspaceTimeNumber(first.time),t2=workspaceTimeNumber(second.time),v1=Number(first.value),v2=Number(second.value);
      if(![t1,t2,v1,v2].every(Number.isFinite))return;
      if(t1===t2){if(t1>=visibleStart&&t1<=visibleEnd){add(v1);add(v2);}return;}
      const start=Math.max(Math.min(t1,t2),visibleStart),end=Math.min(Math.max(t1,t2),visibleEnd);
      if(start>end)return;
      const valueAt=time=>v1+(v2-v1)*((time-t1)/(t2-t1));
      add(valueAt(start));add(valueAt(end));
    };
    workspaceDrawings.forEach(drawing=>{
      const points=Array.isArray(drawing.points)?drawing.points:[];
      if(drawing.type==="horizontal"){add(drawing.price);return;}
      if(drawing.type==="fib"){(workspaceFibLevels(drawing)||[]).forEach(level=>add(level.price));return;}
      if(drawing.type==="trend"&&points.length>=2){addSegment(points[0],points[1]);return;}
      if(drawing.type==="trendChannel"&&points.length>=3){
        const [a,b,c]=points;
        addSegment(a,b);
        addSegment(c,{time:workspaceTimeNumber(c.time)+(workspaceTimeNumber(b.time)-workspaceTimeNumber(a.time)),value:Number(c.value)+(Number(b.value)-Number(a.value))});
        return;
      }
      if(["percent","rect","roundRect","circle","ellipse"].includes(drawing.type)&&points.length>=2){
        const times=points.map(point=>workspaceTimeNumber(point.time)).filter(Number.isFinite);
        if(times.length&&Math.max(...times)>=visibleStart&&Math.min(...times)<=visibleEnd)points.forEach(point=>add(point.value));
        return;
      }
      points.forEach(point=>{const time=workspaceTimeNumber(point.time);if(time>=visibleStart&&time<=visibleEnd)add(point.value);});
    });
    return Number.isFinite(min)&&Number.isFinite(max)?{min,max}:null;
  }
  function refreshWorkspacePriceScale(){
    if(!workspacePriceSeries)return;
    try{workspacePriceSeries.priceScale().applyOptions({autoScale:true});}catch{}
  }
  function updateWorkspaceDrawingScaleSeries(){refreshWorkspacePriceScale();}
  function workspaceTimeNumber(time){
    if(typeof time==="number")return time;
    if(time&&typeof time==="object"&&Number.isFinite(Number(time.year)))return Math.floor(Date.UTC(Number(time.year),Number(time.month)-1,Number(time.day))/1000);
    const parsed=Number(time);return Number.isFinite(parsed)?parsed:NaN;
  }
  function workspaceNominalBarInterval(source=workspaceBars){
    const intervals=[];
    for(let index=1;index<source.length;index++){
      const previous=workspaceTimeNumber(source[index-1]?.time),current=workspaceTimeNumber(source[index]?.time);
      const delta=current-previous;
      if(Number.isFinite(delta)&&delta>0)intervals.push(delta);
    }
    if(intervals.length){
      intervals.sort((a,b)=>a-b);
      const middle=Math.floor(intervals.length/2);
      return intervals.length%2?intervals[middle]:(intervals[middle-1]+intervals[middle])/2;
    }
    const raw=String(workspaceInterval||"15m");
    if(raw==="1M")return 30*86400;
    const match=raw.match(/^(\d+)(m|h|d|w)$/i);
    if(!match)return 86400;
    const amount=Number(match[1]),unit=match[2].toLowerCase();
    const seconds=unit==="m"?60:unit==="h"?3600:unit==="d"?86400:604800;
    return amount*seconds;
  }
  function workspaceLogicalIndexForTime(time,source=workspaceBars){
    const target=workspaceTimeNumber(time);
    if(!Number.isFinite(target)||!Array.isArray(source)||!source.length)return NaN;
    let low=0,high=source.length-1;
    while(low<=high){
      const middle=(low+high)>>1,stamp=workspaceTimeNumber(source[middle].time);
      if(stamp===target)return middle;
      if(stamp<target)low=middle+1;else high=middle-1;
    }
    const interval=workspaceNominalBarInterval(source);
    if(!Number.isFinite(interval)||interval<=0)return NaN;
    if(high<0){
      const first=workspaceTimeNumber(source[0].time);
      return (target-first)/interval;
    }
    if(low>=source.length){
      const lastIndex=source.length-1,last=workspaceTimeNumber(source[lastIndex].time);
      return lastIndex+(target-last)/interval;
    }
    const first=workspaceTimeNumber(source[high].time),second=workspaceTimeNumber(source[low].time);
    if(!Number.isFinite(first)||!Number.isFinite(second)||second<=first)return NaN;
    return high+(target-first)/(second-first);
  }
  function workspaceTimeForLogicalIndex(logicalIndex,source=workspaceBars){
    if(!Number.isFinite(logicalIndex)||!Array.isArray(source)||!source.length)return NaN;
    const lastIndex=source.length-1,interval=workspaceNominalBarInterval(source);
    const firstTime=workspaceTimeNumber(source[0].time),lastTime=workspaceTimeNumber(source[lastIndex].time);
    if(!Number.isFinite(firstTime)||!Number.isFinite(lastTime))return NaN;
    if(logicalIndex<0)return firstTime+logicalIndex*interval;
    if(logicalIndex>lastIndex)return lastTime+(logicalIndex-lastIndex)*interval;
    if(logicalIndex>=lastIndex)return lastTime;
    const left=Math.floor(logicalIndex),fraction=logicalIndex-left;
    const t1=workspaceTimeNumber(source[left].time),t2=workspaceTimeNumber(source[left+1].time);
    return Number.isFinite(t1)&&Number.isFinite(t2)?t1+(t2-t1)*fraction:NaN;
  }
  function workspaceTimeFromCoordinate(x){
    const scale=workspaceChart?.timeScale(),source=workspaceBars;
    if(!scale||!Array.isArray(source)||!source.length)return NaN;
    if(typeof scale.coordinateToLogical==="function"){
      const logicalIndex=scale.coordinateToLogical(x);
      if(Number.isFinite(logicalIndex)){
        const time=workspaceTimeForLogicalIndex(logicalIndex,source);
        if(Number.isFinite(time))return time;
      }
    }
    return workspaceTimeNumber(scale.coordinateToTime(x));
  }
  function workspaceDrawingTimeCoordinate(time){
    const target=workspaceTimeNumber(time),scale=workspaceChart?.timeScale(),source=workspaceBars;
    if(!Number.isFinite(target)||!scale||!Array.isArray(source)||source.length<2)return NaN;
    // Resolve a drawing timestamp against the actual candle timestamps first.
    // Interpolate between adjacent candle centres in pixel space. This avoids
    // logicalToCoordinate collapsing out-of-range/fractional anchors at an edge.
    let low=0,high=source.length-1;
    while(low<=high){
      const middle=(low+high)>>1,stamp=workspaceTimeNumber(source[middle].time);
      if(stamp===target){
        const exactX=scale.timeToCoordinate(source[middle].time);
        return Number.isFinite(exactX)?exactX:scale.logicalToCoordinate(middle);
      }
      if(stamp<target)low=middle+1;else high=middle-1;
    }
    let left,right;
    if(high<0){left=0;right=1;}
    else if(low>=source.length){left=source.length-2;right=source.length-1;}
    else{left=high;right=low;}
    const t1=workspaceTimeNumber(source[left].time),t2=workspaceTimeNumber(source[right].time);
    if(!Number.isFinite(t1)||!Number.isFinite(t2)||t2<=t1)return NaN;
    const x1=scale.timeToCoordinate(source[left].time),x2=scale.timeToCoordinate(source[right].time);
    if(!Number.isFinite(x1)||!Number.isFinite(x2))return NaN;
    const ratio=(target-t1)/(t2-t1);
    return x1+(x2-x1)*ratio;
  }

  function workspaceDrawingLogicalBounds(source=workspaceBars){
    if(!Array.isArray(source)||source.length<2||!workspaceDrawings.length)return null;
    let from=Infinity,to=-Infinity;
    workspaceDrawings.forEach(drawing=>{
      const points=Array.isArray(drawing.points)?drawing.points:[];
      points.forEach(point=>{
        const index=workspaceLogicalIndexForTime(point?.time,source);
        if(Number.isFinite(index)){from=Math.min(from,index);to=Math.max(to,index);}
      });
    });
    return Number.isFinite(from)&&Number.isFinite(to)?{from,to}:null;
  }

  function workspaceIncludeDrawingsInVisibleRange(){
    if(!workspaceChart||!workspaceBars.length)return;
    const drawings=workspaceDrawingLogicalBounds(workspaceBars);
    const visible=workspaceChart.timeScale().getVisibleLogicalRange();
    if(!drawings||!visible)return;
    const padding=2;
    const from=Math.min(visible.from,drawings.from-padding);
    const to=Math.max(visible.to,drawings.to+padding);
    if(from<visible.from-0.5||to>visible.to+0.5){
      try{workspaceChart.timeScale().setVisibleLogicalRange({from,to});}catch{}
    }
  }
  function workspaceDrawingPoint(point){
    if(!point||!workspaceChart||!workspacePriceSeries)return null;
    const x=workspaceDrawingTimeCoordinate(point.time);
    const y=workspacePriceSeries.priceToCoordinate(Number(point.value));
    return Number.isFinite(x)&&Number.isFinite(y)?{x,y}:null;
  }
  function workspaceFibLevels(drawing){
    if(Array.isArray(drawing.points)&&drawing.points.length>=2){
      const first=Number(drawing.points[0].value),second=Number(drawing.points[1].value);
      const high=Math.max(first,second),low=Math.min(first,second),ratios=[0,.236,.382,.5,.618,.786,1];
      return ratios.map(ratio=>({price:high-(high-low)*ratio,label:(ratio*100).toFixed(1)+"%"}));
    }
    return Array.isArray(drawing.levels)?drawing.levels:[];
  }
  function workspaceDrawingTitle(drawing){
    const names={horizontal:"Yatay seviye",trend:"Trend çizgisi",fib:"Fibonacci",trendChannel:"Trend kanalı",percent:"Yükseliş / düşüş ölçümü",rect:"Dikdörtgen",roundRect:"Yuvarlatılmış dikdörtgen",circle:"Daire",ellipse:"Elips"};
    return names[drawing.type]||"Çizim";
  }
  function workspaceSvg(tag,attributes,index,handle=null){
    const node=document.createElementNS("http://www.w3.org/2000/svg",tag);
    Object.entries(attributes||{}).forEach(([key,value])=>node.setAttribute(key,String(value)));
    if(index!==undefined&&index!==null)node.dataset.drawingIndex=String(index);
    if(handle!==null)node.dataset.drawingHandle=String(handle);
    $("workspaceDrawingOverlay").appendChild(node);return node;
  }
  function workspaceAddLine(x1,y1,x2,y2,index,handle="body",color="#e8bd68",width=2){
    workspaceSvg("line",{x1,y1,x2,y2,stroke:color,"stroke-width":Math.max(12,width+10),"stroke-linecap":"round",opacity:.012,"vector-effect":"non-scaling-stroke","pointer-events":"stroke"},index,handle);
    workspaceSvg("line",{x1,y1,x2,y2,stroke:color,"stroke-width":Math.min(1.25,width),"stroke-linecap":"round","vector-effect":"non-scaling-stroke","pointer-events":"none"},null);
  }
  function workspaceAddHandle(x,y,index,handle){
    workspaceSvg("circle",{cx:x,cy:y,r:10,fill:"#ffffff",opacity:.012,stroke:"none","pointer-events":"all"},index,handle);
    workspaceSvg("circle",{cx:x,cy:y,r:3.5,fill:"#13253a",stroke:"#f3c976","stroke-width":1.2,"vector-effect":"non-scaling-stroke","pointer-events":"none"},null);
  }
  function renderWorkspaceDrawingOverlay(){
    const svg=$("workspaceDrawingOverlay"),container=$("workspaceChartContainer");
    if(!svg||!container||!workspaceChart||!workspacePriceSeries)return;
    const width=container.clientWidth,height=container.clientHeight;if(!width||!height)return;
    svg.setAttribute("viewBox","0 0 "+width+" "+height);svg.setAttribute("width",String(width));svg.setAttribute("height",String(height));svg.innerHTML="";
    const renderList=workspaceDraftDrawing?[...workspaceDrawings,workspaceDraftDrawing]:workspaceDrawings;
    renderList.forEach((drawing,index)=>{
      const draft=index>=workspaceDrawings.length,drawIndex=draft?null:index;
      const color=drawing.color||"#e8bd68",points=Array.isArray(drawing.points)?drawing.points:[],coords=points.map(workspaceDrawingPoint);
      if(drawing.type==="horizontal"){
        const y=workspacePriceSeries.priceToCoordinate(Number(drawing.price));if(!Number.isFinite(y))return;
        workspaceAddLine(0,y,width,y,drawIndex,"body",color,1.1);
        if(!draft)workspaceAddHandle(width*.5,y,index,"body");
        return;
      }
      if(drawing.type==="fib"){
        const levels=workspaceFibLevels(drawing),hasAnchors=coords.length>=2&&coords[0]&&coords[1];
        let x1=0;
        if(hasAnchors)x1=Math.min(coords[0].x,coords[1].x);
        const x2=Math.max(x1+18,width-78),labelX=x2+3,labelWidth=Math.max(35,width-labelX-3);
        const precision=instrument()?.decimals||2;
        levels.forEach(level=>{
          const y=workspacePriceSeries.priceToCoordinate(Number(level.price));if(!Number.isFinite(y))return;
          workspaceAddLine(x1,y,x2,y,drawIndex,"body",color,.95);
          workspaceSvg("rect",{x:labelX,y:y-6,width:labelWidth,height:12,rx:2,fill:"#070a0f",opacity:.94,"pointer-events":"none"},null);
          const label=workspaceSvg("text",{x:labelX+3,y:y+2.5,fill:color,"font-size":7.5,"font-family":"DM Sans,monospace","pointer-events":"none"},null);
          label.textContent=(level.label||"Fib")+"  "+fmtPrice(Number(level.price),precision);
        });
        if(hasAnchors&&!draft){workspaceAddHandle(coords[0].x,coords[0].y,index,0);workspaceAddHandle(coords[1].x,coords[1].y,index,1);}
        return;
      }
      if(coords.some(point=>!point))return;
      if(drawing.type==="trend"&&coords.length>=2){
        workspaceAddLine(coords[0].x,coords[0].y,coords[1].x,coords[1].y,drawIndex,"body",color,1.1);
      }else if(drawing.type==="trendChannel"&&coords.length>=3){
        const [first,second,third]=points;
        const firstTime=workspaceTimeNumber(first.time),secondTime=workspaceTimeNumber(second.time),thirdTime=workspaceTimeNumber(third.time);
        const firstValue=Number(first.value),secondValue=Number(second.value),thirdValue=Number(third.value);
        const offsetTime=thirdTime-firstTime,offsetValue=thirdValue-firstValue;
        const farPoint={time:secondTime+offsetTime,value:secondValue+offsetValue};
        const farCoord=workspaceDrawingPoint(farPoint);
        if(!farCoord)return;
        const a=coords[0],b=coords[1],c=coords[2],d=farCoord;
        workspaceSvg("polygon",{points:[a.x+","+a.y,b.x+","+b.y,d.x+","+d.y,c.x+","+c.y].join(" "),fill:"rgba(232,189,104,.055)",stroke:"none","pointer-events":"all"},drawIndex,"body");
        for(let level=0;level<4;level++){
          const ratio=level/3;
          const start=workspaceDrawingPoint({time:firstTime+offsetTime*ratio,value:firstValue+offsetValue*ratio});
          const end=workspaceDrawingPoint({time:secondTime+offsetTime*ratio,value:secondValue+offsetValue*ratio});
          if(start&&end)workspaceAddLine(start.x,start.y,end.x,end.y,drawIndex,"body",color,level===0||level===3?1.15:.85);
        }
      }else if(["rect","roundRect","circle","ellipse"].includes(drawing.type)&&coords.length>=2){
        const a=coords[0],b=coords[1],x=Math.min(a.x,b.x),y=Math.min(a.y,b.y),w=Math.abs(a.x-b.x),h=Math.abs(a.y-b.y);
        if(drawing.type==="circle"){
          const r=Math.min(w,h)/2;workspaceSvg("circle",{cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,r,fill:"rgba(232,189,104,.045)",stroke:color,"stroke-width":1.1,"vector-effect":"non-scaling-stroke","pointer-events":"all"},drawIndex,"body");
        }else if(drawing.type==="ellipse"){
          workspaceSvg("ellipse",{cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,rx:w/2,ry:h/2,fill:"rgba(232,189,104,.045)",stroke:color,"stroke-width":1.1,"vector-effect":"non-scaling-stroke","pointer-events":"all"},drawIndex,"body");
        }else{
          workspaceSvg("rect",{x,y,width:w,height:h,rx:drawing.type==="roundRect"?8:0,ry:drawing.type==="roundRect"?8:0,fill:"rgba(232,189,104,.045)",stroke:color,"stroke-width":1.1,"vector-effect":"non-scaling-stroke","pointer-events":"all"},drawIndex,"body");
        }
      }else if(drawing.type==="percent"&&coords.length>=2){
        const a=coords[0],b=coords[1],delta=Number(points[1].value)-Number(points[0].value),pct=Number(points[0].value)?delta/Number(points[0].value)*100:0;
        workspaceAddLine(a.x,a.y,b.x,b.y,drawIndex,"body",color,1.1);
        const label=workspaceSvg("text",{x:(a.x+b.x)/2+7,y:(a.y+b.y)/2-9,fill:color,"font-size":9,"font-weight":650,"font-family":"DM Sans,monospace","pointer-events":"all"},drawIndex,"body");
        label.textContent=(pct>=0?"+":"")+pct.toFixed(2)+"% · "+(delta>=0?"+":"")+fmtPrice(delta,instrument()?.decimals||2);
      }
      if(!draft&&workspaceSelectedDrawingIndex===index){
        points.forEach((point,pointIndex)=>{if(coords[pointIndex])workspaceAddHandle(coords[pointIndex].x,coords[pointIndex].y,index,pointIndex);});
      }
    });
  }
  function restoreWorkspaceDrawings(syncPriceScale=true){
    if(syncPriceScale)updateWorkspaceDrawingScaleSeries();
    renderWorkspaceDrawingOverlay();
  }
  async function loadWorkspaceChart(){
    const workspace=activeWorkspace();if(!workspace)return;
    const requestId=++workspaceLoadGeneration,requestWorkspaceId=workspace.id,requestInterval=workspaceInterval;
    // Capture the visible date window before replacing the bars. Re-fitting all
    // history on every timeframe switch zoomed the chart out by years and made
    // recent drawings collapse against the far-right edge.
    let previousTimeRange=null;
    if(workspaceChart&&workspaceBars.length&&workspaceLoadedWorkspaceId===requestWorkspaceId){
      try{
        const visible=workspaceChart.timeScale().getVisibleLogicalRange();
        if(visible){
          const from=workspaceTimeForLogicalIndex(visible.from,workspaceBars);
          const to=workspaceTimeForLogicalIndex(visible.to,workspaceBars);
          if(Number.isFinite(from)&&Number.isFinite(to)&&to>from)previousTimeRange={from,to};
        }
      }catch{}
    }
    workspaceLoadBusy=true;$("workspaceChartStatus").textContent="";
    try{
      ensureWorkspaceChart();
      const item=instrument(workspace.symbol);if(!item)throw new Error("Bu çalışma alanının sembolü bulunamadı.");
      const result=await getMarketData(item,requestInterval);
      if(requestId!==workspaceLoadGeneration||activeWorkspaceId!==requestWorkspaceId||workspaceInterval!==requestInterval)return;
      workspaceBars=result.bars;if(!workspaceBars.length)throw new Error("Seçili zaman diliminde mum verisi bulunamadı.");
      createWorkspacePriceSeries();
      let viewportRestored=false;
      if(previousTimeRange){
        const from=workspaceLogicalIndexForTime(previousTimeRange.from,workspaceBars);
        const to=workspaceLogicalIndexForTime(previousTimeRange.to,workspaceBars);
        const visibleFrom=Math.max(0,from),lastIndex=workspaceBars.length-1;
        // When moving to a shorter-history interval (for example 1m/5m),
        // clip only the unavailable left side while retaining right-side padding.
        if(Number.isFinite(visibleFrom)&&Number.isFinite(to)&&from<=lastIndex&&to>visibleFrom){
          try{workspaceChart.timeScale().setVisibleLogicalRange({from:visibleFrom,to});viewportRestored=true;}catch{}
        }
      }
      if(!viewportRestored)setDefaultChartViewport(workspaceChart,workspaceBars);
      // Keep every saved drawing anchor in the chart's visible time window.
      // Without this, a line crossing the viewport edge can appear as a tiny
      // fragment detached from its real endpoints on coarser intervals.
      workspaceIncludeDrawingsInVisibleRange();
      workspaceLoadedInterval=requestInterval;workspaceLoadedWorkspaceId=requestWorkspaceId;
      updateWorkspaceDrawingScaleSeries();restoreWorkspaceDrawings();
      $("workspaceChartTicker").textContent=item.ticker+" · "+requestInterval;
      $("workspaceChartSource").textContent=result.source+" · "+result.delay;
      $("workspaceChartStatus").textContent="ÇALIŞMA ALANI AKTİF";
      $("workspaceLastUpdate").textContent="Son güncelleme "+fmtTime();
      renderWorkspaceDrawingList();saveActiveWorkspace();
      setTimeout(()=>{
        if(requestId!==workspaceLoadGeneration||activeWorkspaceId!==requestWorkspaceId)return;
        try{workspaceChart.resize($("workspacePriceChart").clientWidth,$("workspacePriceChart").clientHeight);renderWorkspaceDrawingOverlay();}catch{}
      },80);
    }catch(error){
      if(requestId===workspaceLoadGeneration){$("workspaceChartStatus").textContent="VERİ HATASI";toast(error.message||"Çalışma alanı grafiği açılamadı.");}
    }finally{
      if(requestId===workspaceLoadGeneration)workspaceLoadBusy=false;
    }
  }
  function workspacePointFromPointer(event){
    const svg=$("workspaceDrawingOverlay"),rect=svg.getBoundingClientRect();
    const x=Math.max(0,Math.min(rect.width,event.clientX-rect.left)),y=Math.max(0,Math.min(rect.height,event.clientY-rect.top));
    const time=workspaceTimeFromCoordinate(x);
    const value=workspacePriceSeries.coordinateToPrice(y);
    return Number.isFinite(time)&&Number.isFinite(value)?{time,value,x,y}:null;
  }
  function workspaceNewDrawingId(){return "draw-"+Date.now()+"-"+Math.random().toString(36).slice(2,6);}
  function workspaceFinishDrawing(drawing){
    if(!drawing)return;
    drawing.id=workspaceNewDrawingId();drawing.color=drawing.color||"#e8bd68";
    if(drawing.type==="fib")drawing.levels=workspaceFibLevels(drawing);
    workspaceDrawings.push(drawing);workspaceSelectedDrawingIndex=workspaceDrawings.length-1;
    workspaceDraftPoints=[];workspaceDraftDrawing=null;workspaceCreateGesture=null;workspaceDrawingMode=null;
    $("workspaceDrawingOverlay").classList.remove("drawing-enabled");
    saveActiveWorkspace();restoreWorkspaceDrawings();renderWorkspaceDrawingList();
    $("workspaceDrawHint").textContent="Çizim kaydedildi. Görünen çizgiyi veya tutamaçlarını sürükleyerek konumunu düzeltebilirsin.";
    document.querySelectorAll("[data-workspace-drawing]").forEach(b=>b.classList.remove("active"));
  }
  function startWorkspaceDrawingPointer(event){
    if(workspaceDrawingMode){
      if(event.pointerType==="mouse"&&event.button!==0)return;
      const point=workspacePointFromPointer(event);if(!point)return;
      event.preventDefault();event.stopPropagation();
      if(workspaceDrawingMode==="horizontal"){
        workspaceFinishDrawing({type:"horizontal",price:point.value,title:"Seviye"});return;
      }
      const mode=workspaceDrawingMode;
      if(mode==="trendChannel"&&workspaceDraftPoints.length>=2){
        workspaceCreateGesture={mode,stage:"boundary",start:point,current:point};
        workspaceDraftDrawing={type:"trendChannel",points:[...workspaceDraftPoints.map(p=>({...p})),{time:point.time,value:point.value}]};
      }else{
        workspaceCreateGesture={mode,stage:"shape",start:point,current:point};
        workspaceDraftDrawing={type:mode,points:[{time:point.time,value:point.value},{time:point.time,value:point.value}]};
      }
      try{$("workspaceDrawingOverlay").setPointerCapture(event.pointerId);}catch{}
      renderWorkspaceDrawingOverlay();return;
    }
    startWorkspaceDrawingDrag(event);
  }
  function moveWorkspaceDrawingPointer(event){
    if(workspaceCreateGesture){
      event.preventDefault();event.stopPropagation();
      const point=workspacePointFromPointer(event);if(!point)return;
      workspaceCreateGesture.current=point;
      if(workspaceCreateGesture.stage==="boundary"){
        workspaceDraftDrawing.points[2]={time:point.time,value:point.value};
      }else workspaceDraftDrawing.points[1]={time:point.time,value:point.value};
      renderWorkspaceDrawingOverlay();return;
    }
    moveWorkspaceDrawingDrag(event);
  }
  function finishWorkspaceDrawingPointer(event){
    if(workspaceCreateGesture){
      event.preventDefault?.();event.stopPropagation?.();
      const gesture=workspaceCreateGesture,point=workspacePointFromPointer(event)||gesture.current;
      if(!point)return;
      const moved=Math.hypot((point.x??0)-(gesture.start.x??0),(point.y??0)-(gesture.start.y??0));
      if(gesture.mode==="trendChannel"&&gesture.stage==="shape"){
        if(moved<4){workspaceCreateGesture=null;workspaceDraftDrawing=null;restoreWorkspaceDrawings();$("workspaceDrawHint").textContent="Ana trend çizgisini grafikte basılı tutup sürükle. Sonra karşı tepe/dip noktasını seç.";return;}
        workspaceDraftPoints=[{time:gesture.start.time,value:gesture.start.value},{time:point.time,value:point.value}];
        workspaceDraftDrawing={type:"trend",points:workspaceDraftPoints.map(p=>({...p}))};workspaceCreateGesture=null;
        renderWorkspaceDrawingOverlay();
        $("workspaceDrawHint").textContent="Ana çizgi hazır. Kanalın karşı sınırını belirleyen tepe/dip noktasına dokunup sürükle.";return;
      }
      if(gesture.mode==="trendChannel"&&gesture.stage==="boundary"){
        const anchor=workspaceDraftPoints[0],end=workspaceDraftPoints[1];
        const third={time:point.time,value:point.value};
        if(Math.abs(third.time-anchor.time)<1&&Math.abs(third.value-anchor.value)<1e-12){workspaceCreateGesture=null;return;}
        workspaceFinishDrawing({type:"trendChannel",points:[{...anchor},{...end},third]});return;
      }
      if(moved<4){workspaceCreateGesture=null;workspaceDraftDrawing=null;restoreWorkspaceDrawings();$("workspaceDrawHint").textContent="Tek bir çizim için grafikte basılı tutup sürükle.";return;}
      workspaceFinishDrawing({type:gesture.mode,points:[{time:gesture.start.time,value:gesture.start.value},{time:point.time,value:point.value}]});return;
    }
    finishWorkspaceDrawingDrag(event);
  }
  function chooseWorkspaceDrawing(mode){
    workspaceDrawingMode=mode;workspaceFirstPoint=null;workspaceDraftPoints=[];workspaceDraftDrawing=null;workspaceCreateGesture=null;
    const overlay=$("workspaceDrawingOverlay");if(overlay)overlay.classList.toggle("drawing-enabled",mode!=="clear"&&!!mode);
    document.querySelectorAll("[data-workspace-drawing]").forEach(b=>b.classList.toggle("active",b.dataset.workspaceDrawing===mode));
    if(mode==="clear"){
      workspaceDrawings=[];workspaceSelectedDrawingIndex=-1;restoreWorkspaceDrawings();saveActiveWorkspace();renderWorkspaceDrawingList();workspaceDrawingMode=null;
      if(overlay)overlay.classList.remove("drawing-enabled");
      document.querySelectorAll("[data-workspace-drawing]").forEach(b=>b.classList.remove("active"));
      $("workspaceDrawHint").textContent="Bu çalışma alanındaki çizimler temizlendi.";return;
    }
    const hints={
      horizontal:"Yatay seviye için grafikte fiyat konumuna bir kez dokun.",
      trend:"Trend çizgisini tek harekette basılı tutup sürükleyerek çiz.",
      fib:"Fibonacci için dipten tepeye (veya tepeden dibe) basılı tutup sürükle.",
      trendChannel:"Önce ana trend çizgisini sürükle; sonra karşı tepe/dip noktasına sürükleyerek dört paralel kanal seviyesini tamamla.",
      percent:"Yükseliş/düşüş yüzdesini başlangıçtan bitişe sürükleyerek ölç.",
      rect:"Dikdörtgeni bir köşeden karşı köşeye sürükleyerek çiz.",
      roundRect:"Yuvarlatılmış dikdörtgeni bir köşeden karşı köşeye sürükleyerek çiz.",
      circle:"Dairenin çapını sürükleyerek belirle.",
      ellipse:"Elipsi bir köşeden karşı köşeye sürükleyerek çiz."
    };
    $("workspaceDrawHint").textContent=hints[mode]||"Çizim için grafikte basılı tutup sürükle.";
  }
  function startWorkspaceDrawingDrag(event){
    const svg=$("workspaceDrawingOverlay"),target=event.target.closest?.("[data-drawing-index]");
    if(!target||workspaceDrawingMode)return;
    const index=Number(target.dataset.drawingIndex);if(!Number.isInteger(index)||!workspaceDrawings[index])return;
    event.preventDefault();event.stopPropagation();
    const rect=svg.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
    const startTime=workspaceTimeFromCoordinate(x);
    const startPrice=workspacePriceSeries.coordinateToPrice(y);
    workspaceSelectedDrawingIndex=index;
    workspaceDrag={index,handle:target.dataset.drawingHandle??"body",startX:x,startY:y,startTime,startPrice,original:JSON.parse(JSON.stringify(workspaceDrawings[index]))};
    try{svg.setPointerCapture(event.pointerId);}catch{}
    renderWorkspaceDrawingOverlay();
  }
  function moveWorkspaceDrawingDrag(event){
    if(!workspaceDrag)return;
    event.preventDefault();event.stopPropagation();
    const rect=$("workspaceDrawingOverlay").getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
    const time=workspaceTimeFromCoordinate(x),price=workspacePriceSeries.coordinateToPrice(y);
    if(!Number.isFinite(time)||!Number.isFinite(price))return;
    const drag=workspaceDrag,drawing=JSON.parse(JSON.stringify(drag.original)),handle=drag.handle;
    if(drawing.type==="horizontal")drawing.price=price;
    else if(drawing.type==="fib"&&(!Array.isArray(drawing.points)||drawing.points.length<2)){
      const delta=price-drag.startPrice;
      drawing.levels=(drawing.levels||[]).map(level=>({...level,price:Number(level.price)+delta}));
    }else if(handle!=="body"&&Array.isArray(drawing.points)){
      const pointIndex=Number(handle);
      if(Number.isInteger(pointIndex)&&drawing.points[pointIndex])drawing.points[pointIndex]={time,value:price};
      if(drawing.type==="fib")drawing.levels=workspaceFibLevels(drawing);
    }else if(Array.isArray(drawing.points)){
      const deltaTime=time-drag.startTime,deltaPrice=price-drag.startPrice;
      drawing.points=drawing.points.map(point=>({time:Number(point.time)+deltaTime,value:Number(point.value)+deltaPrice}));
      if(drawing.type==="fib")drawing.levels=workspaceFibLevels(drawing);
    }
    workspaceDrawings[drag.index]=drawing;restoreWorkspaceDrawings(false);
  }
  function finishWorkspaceDrawingDrag(event){
    if(!workspaceDrag)return;
    event.preventDefault?.();event.stopPropagation?.();
    workspaceDrag=null;saveActiveWorkspace();renderWorkspaceDrawingList();renderWorkspaceDrawingOverlay();
  }
  function renderWorkspaceDrawingList(){
    const host=$("workspaceDrawingList");if(!host)return;host.innerHTML="";
    if(!workspaceDrawings.length){const e=document.createElement("span");e.className="subtle-copy";e.textContent="Henüz çalışma alanı çizimi yok.";host.appendChild(e);return;}
    workspaceDrawings.forEach((drawing,index)=>{
      const row=document.createElement("span");row.className="active-study-pill workspace-drawing-pill";
      const title=document.createElement("span");title.textContent=workspaceDrawingTitle(drawing)+(drawing.type==="horizontal"?" · "+fmtPrice(Number(drawing.price),instrument()?.decimals||2):drawing.type==="fib"?" · "+(workspaceFibLevels(drawing).length||0)+" seviye":"");
      const select=document.createElement("button");select.type="button";select.textContent="↔";select.title="Grafikte seç ve taşı";select.addEventListener("click",()=>{workspaceSelectedDrawingIndex=index;renderWorkspaceDrawingOverlay();$("workspaceDrawHint").textContent="Grafikte seçili çizgiyi veya görünen uç noktalarını sürükleyerek taşı."});
      const remove=document.createElement("button");remove.type="button";remove.textContent="×";remove.title="Çizimi sil";
      remove.addEventListener("click",()=>{workspaceDrawings.splice(index,1);if(workspaceSelectedDrawingIndex===index)workspaceSelectedDrawingIndex=-1;else if(workspaceSelectedDrawingIndex>index)workspaceSelectedDrawingIndex--;saveActiveWorkspace();restoreWorkspaceDrawings();renderWorkspaceDrawingList();});
      row.append(title,select,remove);host.appendChild(row);
    });
  }

    let watchOrderControlsVisible = false;
  try { watchOrderControlsVisible = localStorage.getItem(WATCH_ORDER_KEY) === "1"; } catch {}
  function renderWatchOrderToggle(){
    const button=$("toggleWatchOrderControls");if(!button)return;
    button.textContent=watchOrderControlsVisible?"Taşıma düğmelerini gizle":"Taşıma düğmelerini göster";
    button.setAttribute("aria-expanded",String(watchOrderControlsVisible));
    button.setAttribute("aria-pressed",String(watchOrderControlsVisible));
  }
  function toggleWatchOrderControls(){
    watchOrderControlsVisible=!watchOrderControlsVisible;
    try{localStorage.setItem(WATCH_ORDER_KEY,watchOrderControlsVisible?"1":"0");}catch{}
    document.querySelectorAll(".watch-order-controls").forEach(node=>{node.hidden=!watchOrderControlsVisible;});
    renderWatchOrderToggle();
  }

  function updateWatchlist(){
    const host=$("watchlist");host.innerHTML="";
    const visible=filteredWatchlistIds().map(id=>instrument(id)).filter(Boolean);
    visible.forEach(item=>{
      const row=document.createElement("div");row.className="watch-row"+(item.id===activeSymbol?" active":"");row.dataset.symbol=item.id;row.setAttribute("role","button");row.tabIndex=0;
      row.innerHTML='<span class="watch-symbol-icon"></span><span class="watch-meta"><strong></strong><small></small></span><span class="watch-quote"><strong data-quote-price>—</strong><small data-quote-change>—</small></span><span class="watch-order-controls"'+(watchOrderControlsVisible?"":" hidden")+'><button type="button" class="watch-order-btn" data-move="-1" aria-label="Yukarı taşı">▲</button><button type="button" class="watch-order-btn" data-move="1" aria-label="Aşağı taşı">▼</button></span>';
      row.querySelector(".watch-symbol-icon").textContent=item.ticker.slice(0,2);row.querySelector(".watch-meta strong").textContent=item.ticker;row.querySelector(".watch-meta small").textContent=item.name;
      const visibleIndex=visible.findIndex(v=>v.id===item.id),controls=row.querySelectorAll(".watch-order-btn");
      controls[0].disabled=visibleIndex===0;controls[1].disabled=visibleIndex===visible.length-1;
      row.addEventListener("click",e=>{if(e.target.closest(".watch-order-controls"))return;selectSymbol(item.id);});
      row.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&!e.target.closest(".watch-order-controls")){e.preventDefault();selectSymbol(item.id);}});
      controls.forEach(btn=>btn.addEventListener("click",e=>{e.stopPropagation();moveWatchlistItem(item.id,Number(btn.dataset.move));}));
      host.appendChild(row);
      const cachedQuote=watchQuoteCache.get(item.id);if(cachedQuote)paintWatchlistQuoteRow(item,cachedQuote);
    });
    if(!visible.length){const empty=document.createElement("div");empty.className="subtle-copy";empty.textContent="Bu kategoride izleme sembolü yok.";host.appendChild(empty);}
    refreshWatchlistQuotes();renderWorkspaceNav();renderWatchOrderToggle();syncBinanceLiveSubscriptions();syncTwelveDataSubscriptions();syncBiQuoteSubscriptions();
  }
  async function refreshWatchlistQuotes(){
    if(watchQuoteBusy||document.hidden||(!navigator.onLine&&nativeNetworkOnline!==true))return;
    watchQuoteBusy=true;
    try{
      const items=watchlist.map(id=>instrument(id)).filter(Boolean);
      let cursor=0;
      const worker=async()=>{
        while(cursor<items.length){
          const item=items[cursor++];
          let quote=null;
          if(item.type==="forex"){
            const fast=biQuoteLiveQuotes.get(item.id);
            if(fast&&Date.now()-fast.receivedAt<8000)quote=fast;
          }
          if(!quote&&isBinanceSpotInstrument(item)){
            const live=binanceLiveQuotes.get(String(item.pair).toUpperCase());
            if(live&&Date.now()-live.receivedAt<8000)quote=live;
          }
          if(!quote&&item.twelveDataSymbol){
            const live=twelveDataLiveQuotes.get(item.id);
            if(live&&Date.now()-live.receivedAt<8000)quote=live;
          }
          if(quote){
            if(item.type==="stock"||item.type==="index"||item.type==="forex")twelveDataBaseQuotes.set(item.id,quote);
            updateWatchlistQuoteRow(item,quote);
            continue;
          }
          const cached=watchQuoteCache.get(item.id);
          if(cached&&Date.now()-Number(cached.updatedAt||0)<6000){
            paintWatchlistQuoteRow(item,cached);
            continue;
          }
          try{quote=await fetchQuote(item.id);}catch{quote=null;}
          if(!quote)continue;
          if(item.type==="stock"||item.type==="index"||item.type==="forex")twelveDataBaseQuotes.set(item.id,quote);
          updateWatchlistQuoteRow(item,quote);
        }
      };
      await Promise.all(Array.from({length:Math.min(8,items.length)},()=>worker()));
    }finally{watchQuoteBusy=false;}
  }

  async function refreshActiveQuote(){
    if(activeQuoteBusy||document.hidden||(!navigator.onLine&&nativeNetworkOnline!==true))return;
    const item=instrument();
    if(!item||isBinanceSpotInstrument(item))return;
    if(item.type==="forex"){
      const fast=biQuoteLiveQuotes.get(item.id);
      if(biQuoteConnected&&fast&&Date.now()-fast.receivedAt<5000)return;
      const twelve=twelveDataLiveQuotes.get(item.id);
      if(twelve&&Date.now()-twelve.receivedAt<5000)return;
    }
    if(item.marketGroup==="usa"&&twelveDataSocket?.readyState===window.WebSocket.OPEN)return;
    activeQuoteBusy=true;
    const requestedSymbol=item.id;
    try{
      const quote=await fetchQuote(requestedSymbol);
      if(!quote||activeSymbol!==requestedSymbol)return;
      if(item.type==="stock"||item.type==="index"||item.type==="forex")twelveDataBaseQuotes.set(item.id,quote);
      renderInstrumentHeader(item,quote,bars[bars.length-1]||null);
      $("chartSource").textContent=marketProviderLabel(item);
      $("lastUpdate").textContent="Son fiyat kontrolü "+fmtTime();
      const price=Number(quote.lastPrice??quote.price??quote.close);
      if(Number.isFinite(price)&&price>0)updateExternalLiveBar(item,price,Math.floor(Date.now()/1000));
    }catch{}
    finally{activeQuoteBusy=false;}
  }

  async function renderSearchResults(query){
    const host=$("searchResults");host.innerHTML="";
    const q=String(query||"").toLocaleLowerCase("tr-TR").trim();if(!q){host.hidden=true;return;}
    const requestId=++searchRequestId;
    const appendItem=item=>{
      if([...host.querySelectorAll(".search-result")].some(node=>node.dataset.symbol===item.id))return;
      const b=document.createElement("button");b.type="button";b.className="search-result";b.dataset.symbol=item.id;b.innerHTML='<span><strong></strong><small></small></span><em></em>';
      b.querySelector("strong").textContent=item.ticker;b.querySelector("small").textContent=item.name;b.querySelector("em").textContent=item.exchange;
      b.addEventListener("click",()=>{selectSymbol(item.id);$("symbolSearch").value="";host.hidden=true;});host.appendChild(b);
    };
    symbols.filter(s=>symbolMatches(s,q)).slice(0,15).forEach(appendItem);
    if(q.length>=2){
      try{await loadMarketCatalogs();}catch{}
      if(requestId!==searchRequestId)return;
      symbols.filter(s=>symbolMatches(s,q)).slice(0,20).forEach(appendItem);
      const upper=q.toUpperCase().replace(/\s+/g,""),forexCompact=upper.replace("/",""),isUsdtPair=/^[A-Z0-9]{2,18}USDT$/.test(upper);
      const currencies=new Set(["USD","EUR","GBP","JPY","CHF","CAD","AUD","NZD","TRY","CNY","CNH","HKD","SGD","SEK","NOK","DKK","PLN","MXN","ZAR","INR","KRW","BRL","RUB","THB"]);
      const isForex=/^[A-Z]{6}$/.test(forexCompact)&&currencies.has(forexCompact.slice(0,3))&&currencies.has(forexCompact.slice(3));
      if(isForex){const item=ensureInstrument("YAHOO:"+forexCompact+"=X");if(item)appendItem(item);}
      else if(!isUsdtPair&&/^[A-Z0-9]{3,8}$/.test(upper)&&!symbols.some(s=>s.ticker.toUpperCase()===upper||String(s.pair||"").toUpperCase()===upper)&&!symbols.some(s=>s.id==="BIST:"+upper)){const item=ensureInstrument("BIST:"+upper);if(item)appendItem(item);}
      if(/^[A-Z0-9.^_-]+(=X|=F)$/.test(upper)){const item=ensureInstrument("YAHOO:"+upper);if(item)appendItem(item);}
      const exactCryptoMatch=symbols.some(s=>s.type==="crypto"&&(s.ticker.toUpperCase()===upper||String(s.pair||"").toUpperCase()===upper));
      if(isUsdtPair&&!exactCryptoMatch&&Date.now()-marketCatalogLastForcedRefreshAt>45_000){
        marketCatalogLastForcedRefreshAt=Date.now();
        try{await loadMarketCatalogs(true);}catch{}
        if(requestId!==searchRequestId)return;
        symbols.filter(s=>symbolMatches(s,q)).slice(0,20).forEach(appendItem);
      }
    }
    if(!host.querySelector(".search-result")){const hint=document.createElement("div");hint.className="subtle-copy";hint.style.padding="10px";hint.textContent=q.length>=2?"Sembol bulunamadı. Tam kodu veya borsa önekini deneyebilirsin.":"En az 2 karakter yaz.";host.appendChild(hint);}
    host.hidden=false;
  }

    function renderLayouts() {
    const host=$("savedLayouts");host.innerHTML="";
    if (!layouts.length) {const e=document.createElement("span");e.className="subtle-copy";e.textContent="Henüz kayıtlı düzen yok.";host.appendChild(e);return;}
    layouts.forEach((layout,index)=>{
      const item=document.createElement("div");item.className="saved-layout";
      const label=document.createElement("span");label.textContent=layout.name;
      const load=document.createElement("button");load.textContent="Yükle";load.addEventListener("click",()=>loadLayout(index));
      const del=document.createElement("button");del.className="delete";del.textContent="Sil";del.addEventListener("click",()=>deleteLayout(index));
      item.append(label,load,del);host.appendChild(item);
    });
  }

  function saveLayout() {
    const name=$("layoutName").value.trim();
    if (!name) {toast("Önce düzenine bir isim ver.");return;}
    const layout={name,symbol:activeSymbol,interval:activeInterval,chartType,studies:[...activeStudies],movingAverages:maSlots.map(slot=>({...slot})),drawings:drawingLines.map(d=>JSON.parse(JSON.stringify(({...d,_runtimeId:undefined})) ))};
    const index=layouts.findIndex(x=>x.name.toLocaleLowerCase("tr-TR")===name.toLocaleLowerCase("tr-TR"));
    if (index>=0) layouts[index]=layout;else layouts.unshift(layout);
    layouts=layouts.slice(0,40);saveLayouts();renderLayouts();toast("Grafik düzeni kaydedildi.");
  }

  function loadLayout(index) {
    const layout=layouts[index];if(!layout)return;
    if (!ensureInstrument(layout.symbol)) { toast("Kayıtlı sembol bu sürümde tanınmıyor."); return; }
    clearDrawingRuntime();
    activeSymbol=layout.symbol;
    activeInterval=layout.interval;
    chartType=layout.chartType;
    activeStudies=[...layout.studies];
    if(Array.isArray(layout.movingAverages)){maSlots=normalizeMaSlots(layout.movingAverages);saveMaSlots();renderMovingAverageControls();}
    drawingLines=Array.isArray(layout.drawings)?layout.drawings:[];
    saveStudies();saveDrawings();
    document.querySelectorAll("#timeframes button").forEach(b=>b.classList.toggle("active",b.dataset.interval===activeInterval));
    $("candlesButton").classList.toggle("active",chartType==="candles");
    $("lineButton").classList.toggle("active",chartType==="line");
    updateWatchlist();
    loadChart();
    toast(layout.name+" yüklendi.");
  }

  function deleteLayout(index) {
    layouts.splice(index,1);saveLayouts();renderLayouts();toast("Düzen silindi.");
  }

  async function selectSymbol(id,keepSettings=false) {
    if(activeWorkspaceId)showRawChart();
    if (!ensureInstrument(id)) return;
    clearDrawingRuntime();
    activeSymbol=id;
    activeStudies=keepSettings?activeStudies:loadStudies(id);
    drawingLines=keepSettings?drawingLines:loadDrawings(id);
    document.querySelectorAll(".timeframe-group button").forEach(b=>b.classList.toggle("active",b.dataset.interval===activeInterval));
    updateWatchlist();
    await loadChart();
  }

  async function loadChart(preserveView = false) {
    const requestId=++chartRequestId;
    const requestedSymbol=activeSymbol;
    const requestedInterval=activeInterval;
    const item=instrument(requestedSymbol);
    const previousBarsLength=bars.length;
    const previousLastBarTime=bars.length?Number(bars[bars.length-1].time):null;
    const savedLogicalRange=preserveView&&chart?chart.timeScale().getVisibleLogicalRange():readSavedRange();
    const savedTimeRange=preserveView&&chart?chart.timeScale().getVisibleRange():readSavedTimeRange();
    if (!item) return;
    if (!createChartIfNeeded()) {
      setMessage("Grafik motoru yüklenemedi","Grafik motoru başlatılamadı. Tekrar yüklemeyi dene.","reload");
      setStatus("GRAFİK MOTORU YOK","warn");return;
    }
    isLoading=true;
    hideMessage();
    if(isBinanceSpotInstrument(item)){
      setStatus(binanceMarketSocket?.readyState===window.WebSocket.OPEN?"BINANCE · CANLI":"BINANCE · BAĞLANIYOR",binanceMarketSocket?.readyState===window.WebSocket.OPEN?"good":"warn");
    }else{
      setStatus("","warn");
    }
    $("chartSource").textContent=marketProviderLabel(item);
    $("chartTicker").textContent=item.ticker;
    try {
      const cacheKey=requestedSymbol+"|"+requestedInterval;
      const cachedEntry=marketDataCache.get(cacheKey);
      const hasFreshMemoryCache=cachedEntry&&Date.now()-cachedEntry.savedAt<CHART_DATA_CACHE_TTL_MS;
      const persistentEntry=hasFreshMemoryCache?null:readPersistentChartCache(cacheKey);
      let result;
      if(hasFreshMemoryCache){
        result=cachedEntry.result;
      }else if(persistentEntry){
        // Render the last saved candles immediately, then refresh them without blocking the chart.
        result=persistentEntry.result;
        marketDataCache.set(cacheKey,{result,savedAt:Date.now()});
        withTimeout(
          getMarketData(item,requestedInterval),
          16000,
          "Arka plan piyasa verisi yenilenemedi."
        ).then(freshResult=>{
          marketDataCache.set(cacheKey,{result:freshResult,savedAt:Date.now()});
          writePersistentChartCache(cacheKey,freshResult);
          if(requestId===chartRequestId&&activeSymbol===requestedSymbol&&activeInterval===requestedInterval){
            loadChart(true);
          }
        }).catch(()=>{});
      }else{
        result=await withTimeout(
          getMarketData(item,requestedInterval),
          16000,
          "Piyasa verisi 16 saniye içinde yanıt vermedi. Bağlantıyı kontrol edip yeniden dene."
        );
        if(requestId!==chartRequestId||activeSymbol!==requestedSymbol||activeInterval!==requestedInterval)return;
        marketDataCache.set(cacheKey,{result,savedAt:Date.now()});
        writePersistentChartCache(cacheKey,result);
        if(marketDataCache.size>30)marketDataCache.delete(marketDataCache.keys().next().value);
      }
      if(requestId!==chartRequestId||activeSymbol!==requestedSymbol||activeInterval!==requestedInterval)return;
      bars=result.bars;
      stochRsiHistoryBars=Array.isArray(result.stochWarmupBars)?result.stochWarmupBars.slice(-1000):[];
      if(item.type==="stock"||item.type==="index"||item.type==="forex")twelveDataBaseQuotes.set(item.id,result.quote);
      if (!bars.length) throw new Error("Seçili sembol ve zaman aralığı için mum verisi bulunamadı.");
      clearDrawingRuntime();
      ensureMainSeries();
      if (chartType==="candles") candleSeries.setData(bars);
      else lineSeries.setData(bars.map(b=>({time:b.time,value:b.close})));
      volumeSeries.setData(bars.map(b=>({time:b.time,value:b.volume||0,color:b.close>=b.open?"rgba(53,214,160,.28)":"rgba(255,113,134,.28)"})));
      renderStudies();
      drawingLines=loadDrawings(activeSymbol);
      restoreDrawingLines();renderDrawingList();
      let timeRange=savedTimeRange||logicalRangeToTimeRange(savedLogicalRange,bars);
      if(timeRange){
        // When the user was already at the live edge, follow newly closed candles
        // by their real elapsed time. Otherwise keep the exact timestamps in view.
        const newLastBarTime=Number(bars[bars.length-1]?.time);
        const wasFollowing=preserveView&&previousBarsLength>0&&savedLogicalRange&&savedLogicalRange.to>=previousBarsLength-5;
        if(wasFollowing&&Number.isFinite(previousLastBarTime)&&Number.isFinite(newLastBarTime)&&newLastBarTime>previousLastBarTime){
          const elapsed=newLastBarTime-previousLastBarTime;
          timeRange={from:Number(timeRange.from)+elapsed,to:Number(timeRange.to)+elapsed};
        }
        try{
          chart.timeScale().setVisibleRange(timeRange);
          saveVisibleTimeRange(chart.timeScale().getVisibleRange());
        }catch{
          // Do not fitContent on a refresh failure: preserving the user's
          // current zoom/scroll position is safer than snapping to the left.
          try{chart.timeScale().setVisibleLogicalRange(savedLogicalRange);}catch{}
        }
      }else{
        setDefaultChartViewport(chart,bars);
        saveVisibleTimeRange(chart.timeScale().getVisibleRange());
      }
      const alignedRange=chart.timeScale().getVisibleLogicalRange();
      if(alignedRange)syncRawChartRanges(chart,alignedRange);
      updateMarketRangeLevels();
      const fastForexQuote=item.type==="forex"?biQuoteLiveQuotes.get(item.id):null;
      const liveQuote=isBinanceSpotInstrument(item)?binanceLiveQuotes.get(String(item.pair).toUpperCase()):(fastForexQuote&&Date.now()-fastForexQuote.receivedAt<45000?fastForexQuote:null)||(item.twelveDataSymbol?twelveDataLiveQuotes.get(item.id):null);
      renderInstrumentHeader(item,liveQuote||result.quote,bars[bars.length-1]);
      $("chartSource").textContent=liveQuote?.biQuoteLive?"BiQuote · MT5 TICK":liveQuote?.twelveDataLive?"Twelve Data · CANLI":marketProviderLabel(item);
      $("dataDelay").textContent=liveQuote?.biQuoteLive?"Forex · MT5 aracı kurum tick akışı · tick geldikçe":liveQuote?.twelveDataLive?(item.type==="forex"?"Forex · Twelve Data yedek WebSocket akışı":"ABD hisse senedi · Twelve Data WebSocket fiyat akışı"):result.delay;
      $("lastUpdate").textContent="Son güncelleme "+fmtTime();
      $("chartStatusText").textContent="GRAFİK AKTİF";
      $("chartLiveStatus").classList.add("ready");
      $("chartOverlay").hidden=true;
      setStatus(isBinanceSpotInstrument(item)?(binanceMarketSocket?.readyState===window.WebSocket.OPEN?"BINANCE · CANLI":"BINANCE · AKTİF"):liveQuote?.biQuoteLive?"FOREX · BİQUOTE MT5 TICK":liveQuote?.twelveDataLive?(item.type==="forex"?"FOREX · TWELVE DATA YEDEK":"ABD HİSSE · TWELVE DATA CANLI"):marketStatusLabel(item),"good");
      updateWatchlist();
      scheduleRefresh();
    } catch(error) {
      if(requestId!==chartRequestId||activeSymbol!==requestedSymbol||activeInterval!==requestedInterval)return;
      const keyMissing=error.code==="BIST_API_KEY_REQUIRED";
      if (keyMissing) {
        setMessage("BIST veri bağlantısı gerekli","PETKM ve BIST endeksleri için uygulama içinde kendi mum motorumuzu kullanıyoruz. Lisanslı 15 dk gecikmeli istfin API anahtarını ekle; Investing ve TradingView sayfasına yönlendirme yapılmaz.",true);
        setStatus("BIST VERİ ANAHTARI GEREKLİ","warn");
      } else {
        setMessage("Grafik verisi alınamadı",error.message||"Veri sağlayıcıya ulaşılamadı. Daha sonra tekrar dene.","retry");
        setStatus("VERİ HATASI","warn");
      }
      $("chartSource").textContent=item.provider==="yahoo"?"Yahoo Finance · bağlantı hatası":item.provider?.startsWith("okx")?"OKX · bağlantı hatası":"Binance · bağlantı hatası";
      $("dataDelay").textContent="Veri doğrulanamadı";
    } finally {
      if(requestId===chartRequestId)isLoading=false;
    }
  }

  function scheduleRefresh() {
    clearTimeout(refreshTimer);
    const item=instrument();
    if(isBinanceSpotInstrument(item)){
      refreshTimer=setTimeout(async()=>{
        if(document.hidden){scheduleRefresh();return;}
        const live=binanceLiveQuotes.get(String(item.pair).toUpperCase());
        if(!live||Date.now()-live.receivedAt>12000){
          const quote=await fetchQuote(item.id).catch(()=>null);
          if(quote&&activeSymbol===item.id)renderInstrumentHeader(item,quote,bars[bars.length-1]);
          await loadChart(true);
        }else scheduleRefresh();
      },30000);
      return;
    }
    refreshTimer=setTimeout(async()=>{
      if (!document.hidden) await loadChart(true);
      else scheduleRefresh();
    },item?.type==="bist"?60000:30000);
  }

  function selectInterval(interval) {
    if (!intervals.includes(interval)) return;
    activeInterval=interval;
    document.querySelectorAll("#timeframes button").forEach(b=>b.classList.toggle("active",b.dataset.interval===interval));
    renderWorkspaceNav();syncBinanceLiveSubscriptions();
    loadChart();
  }

  function resetMainChartView(){
    if(!chart)return;
    try{
      // Match a double-click on the right price scale: reset vertical autoscaling
      // without fitting the entire candle history into the horizontal viewport.
      chart.priceScale("right").applyOptions({autoScale:true});
      setDefaultChartViewport(chart,bars);
      saveVisibleTimeRange(chart.timeScale().getVisibleRange());
      const range=chart.timeScale().getVisibleLogicalRange();
      if(range)syncRawChartRanges(chart,range);
      updateMarketRangeLevels();
    }catch(error){
      console.warn("Grafik ölçeği sıfırlanamadı:",error);
      toast("Grafik ölçeği şu anda sıfırlanamadı.");
      return;
    }
    toast("Grafik görünümü varsayılan ölçeğe döndürüldü.");
  }

  function setChartType(type) {
    if (type===chartType) return;
    chartType=type;
    $("candlesButton").classList.toggle("active",type==="candles");
    $("lineButton").classList.toggle("active",type==="line");
    if (bars.length) {
      clearDrawingRuntime();
      ensureMainSeries();
      if (type==="candles") candleSeries.setData(bars);
      else lineSeries.setData(bars.map(b=>({time:b.time,value:b.close})));
      volumeSeries.setData(bars.map(b=>({time:b.time,value:b.volume||0,color:b.close>=b.open?"rgba(53,214,160,.28)":"rgba(255,113,134,.28)"})));
      renderStudies();
      drawingLines=loadDrawings(activeSymbol);
      restoreDrawingLines();
      updateMarketRangeLevels();
    }
  }

  function toggleFavorite() {
    if (watchlist.includes(activeSymbol)) watchlist=watchlist.filter(x=>x!==activeSymbol);
    else watchlist.unshift(activeSymbol);
    watchlist=watchlist.slice(0,30);saveWatchlist();updateWatchlist();
    $("favoriteButton").classList.toggle("active",watchlist.includes(activeSymbol));
    $("favoriteButton").textContent=watchlist.includes(activeSymbol)?"★":"☆";
  }

  async function verifyIstfinKey(key) {
    const response=await fetch(ISTFIN+"/bars/PETKM?interval=15m&limit=3",{
      cache:"no-store",headers:{Authorization:"Bearer "+key,Accept:"application/json"}
    });
    const body=await response.json().catch(()=>({}));
    if (!response.ok) throw new Error(body?.error?.message||"API anahtarı doğrulanamadı ("+response.status+").");
    if (!Array.isArray(body.data)||!body.data.length) throw new Error("Anahtar çalışıyor ancak PETKM için mum verisi bulunamadı.");
    return true;
  }

  async function saveApiKey() {
    const key=$("istfinApiKey").value.trim();
    if (!key) {setSettingsMessage("API anahtarı boş bırakılamaz.",true);return;}
    $("saveApiKey").disabled=true;$("saveApiKey").textContent="Kontrol ediliyor…";
    try {
      await verifyIstfinKey(key);
      localStorage.setItem(ISTFIN_KEY,key);
      $("istfinState").textContent="BAĞLANDI";$("istfinState").classList.add("ready");
      setSettingsMessage("Bağlantı doğrulandı. Anahtar bu telefona kaydedildi.");
      toast("BIST veri bağlantısı hazır.");
      if (instrument()?.type==="bist") await loadChart();
      updateWatchlist();
    } catch(error) {
      setSettingsMessage(error.message,true);
    } finally {
      $("saveApiKey").disabled=false;$("saveApiKey").textContent="Bağlantıyı doğrula ve kaydet";
    }
  }

  function setSettingsMessage(message,error=false) {
    $("settingsMessage").textContent=message;
    $("settingsMessage").classList.toggle("error",error);
  }

  function openSettings() {
    $("settingsBackdrop").hidden=false;
    $("istfinApiKey").value=getIstfinKey();
    $("istfinState").textContent=getIstfinKey()?"KAYITLI":"AYARLANMADI";
    $("istfinState").classList.toggle("ready",!!getIstfinKey());
    $("twelveDataApiKey").value=getTwelveDataKey();
    $("twelveDataState").textContent=getTwelveDataKey()?"KAYITLI":"AYARLANMADI";
  }

  function closeSettings() { $("settingsBackdrop").hidden=true; }

  function bindEvents() {
    $("timeframes").addEventListener("click",e=>{
      const b=e.target.closest("[data-interval]");if(b)selectInterval(b.dataset.interval);
    });
    $("symbolSearch").addEventListener("input",e=>{
      clearTimeout(symbolSearchTimer);
      const value=e.target.value;
      symbolSearchTimer=setTimeout(()=>renderSearchResults(value),220);
    });
    $("symbolSearch").addEventListener("keydown",async e=>{
      if(e.key==="Enter"){
        const query=e.target.value;try{await loadMarketCatalogs();}catch{}
        const id=resolveSymbol(query);
        if(id){selectSymbol(id);e.target.value="";$("searchResults").hidden=true;}
        else toast("Sembol bulunamadı. Borsa kodunu ve işlem türünü kontrol et.");
      }
      if(e.key==="Escape")$("searchResults").hidden=true;
    });
    document.addEventListener("click",e=>{if(!e.target.closest(".symbol-search"))$("searchResults").hidden=true;});
    document.addEventListener("keydown",e=>{if(e.key==="/"&&!["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();$("symbolSearch").focus();}});
    $("exportWatchlist").addEventListener("click",exportWatchlistBackup);
    $("importWatchlist").addEventListener("click",importWatchlistBackup);
    $("exportWorkspaces").addEventListener("click",exportWorkspacesBackup);
    $("importWorkspaces").addEventListener("click",importWorkspacesBackup);
    $("toggleWatchOrderControls").addEventListener("click",toggleWatchOrderControls);
    document.querySelectorAll("[data-watch-filter]").forEach(b=>b.addEventListener("click",()=>{
      activeFilter=b.dataset.watchFilter;document.querySelectorAll("[data-watch-filter]").forEach(x=>x.classList.toggle("active",x===b));updateWatchlist();
    }));
    $("favoriteButton").addEventListener("click",toggleFavorite);
    $("rawChartMode").addEventListener("click",showRawChart);
    $("createWorkspaceButton").addEventListener("click",createWorkspace);
    $("workspaceBackButton").addEventListener("click",closeActiveWorkspace);
    $("workspaceSaveButton").addEventListener("click",()=>{saveActiveWorkspace();toast("Çalışma alanı kaydedildi.");});
    $("renameWorkspaceButton").addEventListener("click",openWorkspaceRename);
    $("workspaceRenameForm").addEventListener("submit",commitWorkspaceRename);
    $("cancelWorkspaceRename").addEventListener("click",closeWorkspaceRename);
    $("workspaceDeleteButton").addEventListener("click",deleteActiveWorkspace);
    $("workspaceRefreshButton").addEventListener("click",loadWorkspaceChart);
    $("workspaceTimeframes").addEventListener("click",e=>{const button=e.target.closest("[data-workspace-interval]");if(!button)return;workspaceInterval=button.dataset.workspaceInterval;document.querySelectorAll("[data-workspace-interval]").forEach(b=>b.classList.toggle("active",b===button));saveActiveWorkspace();renderWorkspaceNav();loadWorkspaceChart();});
    document.querySelectorAll("[data-workspace-chart-type]").forEach(b=>b.addEventListener("click",()=>{workspaceChartType=b.dataset.workspaceChartType;document.querySelectorAll("[data-workspace-chart-type]").forEach(x=>x.classList.toggle("active",x===b));saveActiveWorkspace();loadWorkspaceChart();}));
    document.querySelectorAll("[data-workspace-drawing]").forEach(b=>b.addEventListener("click",()=>chooseWorkspaceDrawing(b.dataset.workspaceDrawing)));
    $("openPriceAlerts").addEventListener("click",openPriceAlerts);
    $("closePriceAlerts").addEventListener("click",closePriceAlerts);
    $("priceAlertBackdrop").addEventListener("click",e=>{if(e.target===$("priceAlertBackdrop"))closePriceAlerts();});
    $("createPriceAlert").addEventListener("click",createPriceAlert);
    $("enableAlertNotifications").addEventListener("click",requestAlertNotifications);
    document.querySelectorAll("[data-study]").forEach(b=>b.addEventListener("click",()=>toggleStudy(b.dataset.study)));
    $("applyMaSlots").addEventListener("click",applyMovingAverageParams);
    document.querySelectorAll("[data-deck]").forEach(b=>b.addEventListener("click",()=>{
      const deck=b.dataset.deck;
      document.querySelectorAll("[data-deck]").forEach(x=>x.classList.toggle("active",x===b));
      $("indicatorDeck").hidden=deck!=="indicators";$("drawingDeck").hidden=deck!=="drawings";$("layoutDeck").hidden=deck!=="layouts";
      $("indicatorButton").classList.toggle("active",deck==="indicators");
    }));
    document.querySelectorAll("[data-drawing]").forEach(b=>b.addEventListener("click",()=>beginDrawing(b.dataset.drawing)));
    $("candlesButton").addEventListener("click",()=>setChartType("candles"));
    $("lineButton").addEventListener("click",()=>setChartType("line"));
    $("drawButton").addEventListener("click",()=>{
      const workspaces=symbolWorkspaces();
      if(workspaces.length)openWorkspace(workspaces[workspaces.length-1].id);
      else createWorkspace();
    });
    $("indicatorButton").addEventListener("click",()=>{
      const panel=$("indicatorDeck"),opening=panel.hidden;
      panel.hidden=!opening;
      if(opening){$("drawingDeck").hidden=true;$("layoutDeck").hidden=true;}
      document.querySelectorAll("[data-deck]").forEach(button=>button.classList.toggle("active",opening&&button.dataset.deck==="indicators"));
      $("indicatorButton").classList.toggle("active",opening);
    });
    $("layoutButton").addEventListener("click",()=>document.querySelector('[data-deck="layouts"]').click());
    $("refreshButton").addEventListener("click",()=>loadChart());
    $("resetPriceScaleButton").addEventListener("click",resetMainChartView);
    $("saveLayout").addEventListener("click",saveLayout);
    $("saveState").addEventListener("click",()=>{saveStudies();saveDrawings();toast("Grafik ayarları otomatik kaydedildi.");});
    $("applyMacdParams").addEventListener("click",applyMacdParams);
    $("applyStochRsiParams").addEventListener("click",applyStochRsiParams);
    $("applyOverlayParams").addEventListener("click",applyOverlayParams);
    $("applyStochRsiParams").addEventListener("click",applyStochRsiParams);
    $("openSettings").addEventListener("click",openSettings);
    $("closeSettings").addEventListener("click",closeSettings);
    $("settingsBackdrop").addEventListener("click",e=>{if(e.target===$("settingsBackdrop"))closeSettings();});
    $("saveApiKey").addEventListener("click",saveApiKey);
    $("saveTwelveDataKey").addEventListener("click",saveTwelveDataKey);
    $("clearTwelveDataKey").addEventListener("click",()=>{
      localStorage.removeItem(TWELVE_DATA_KEY);$("twelveDataApiKey").value="";
      twelveDataLiveQuotes.clear();twelveDataAuthFailed=false;twelveDataSubscriptionSignature="";
      syncTwelveDataSubscriptions();syncBiQuoteSubscriptions();setTwelveDataState("AYARLANMADI",false);
      setSettingsMessage("Twelve Data anahtarı bu cihazdan silindi.");
    });
    $("toggleTwelveDataKeyVisibility").addEventListener("click",()=>{
      $("twelveDataApiKey").type=$("twelveDataApiKey").type==="password"?"text":"password";
    });
    $("clearApiKey").addEventListener("click",()=>{
      localStorage.removeItem(ISTFIN_KEY);$("istfinApiKey").value="";
      $("istfinState").textContent="AYARLANMADI";$("istfinState").classList.remove("ready");
      setSettingsMessage("API anahtarı bu cihazdan silindi.");updateWatchlist();
    });
    $("toggleKeyVisibility").addEventListener("click",()=>{
      $("istfinApiKey").type=$("istfinApiKey").type==="password"?"text":"password";
    });
    $("chartMessageAction").addEventListener("click",()=>{
      const action=$("chartMessageAction").dataset.action;
      if(action==="retry"){loadChart();return;}
      if(action==="reload"){window.location.reload();return;}
      openSettings();
    });
    $("mobileNav").addEventListener("click",()=>document.body.classList.add("sidebar-open"));
    $("closeSidebar").addEventListener("click",()=>document.body.classList.remove("sidebar-open"));
    $("sidebarScrim").addEventListener("click",()=>document.body.classList.remove("sidebar-open"));
    $("fullscreenButton").addEventListener("click",()=>{
      const visibleRange=chart?chart.timeScale().getVisibleRange():null;
      $("chartWorkspace").classList.toggle("expanded");
      $("chartContainer").style.height=$("chartWorkspace").classList.contains("expanded")?"72vh":"";
      if(chart){setTimeout(()=>{
        try{if(visibleRange)chart.timeScale().setVisibleRange(visibleRange);else setDefaultChartViewport(chart,bars);}
        catch{}
      },120);}
    });
    $("chartContainer").addEventListener("click",()=>{});
  }



  function updateMarketRangeLevels(){
    const tags=[
      {id:"marketHighTag",valueId:"marketHighValue",kind:"high"},
      {id:"marketAverageTag",valueId:"marketAverageValue",kind:"average"},
      {id:"marketLowTag",valueId:"marketLowValue",kind:"low"}
    ];
    if(!bars.length||!chart){tags.forEach(t=>{const el=$(t.id);if(el)el.hidden=true;});return;}
    const logical=chart.timeScale().getVisibleLogicalRange();
    const start=logical?Math.max(0,Math.floor(logical.from)):0;
    const end=logical?Math.min(bars.length-1,Math.ceil(logical.to)):bars.length-1;
    const slice=bars.slice(start,end+1);
    if(!slice.length)return;
    let high=-Infinity,low=Infinity,sum=0;
    for(const bar of slice){high=Math.max(high,bar.high);low=Math.min(low,bar.low);sum+=(bar.high+bar.low+bar.close)/3;}
    const average=sum/slice.length;
    const values={high,average,low};
    const item=instrument(),series=chartType==="candles"?candleSeries:lineSeries,host=$("chartContainer"),height=host.clientHeight;
    const placements=tags.map(t=>{
      const value=values[t.kind],el=$(t.id),valueEl=$(t.valueId);
      valueEl.textContent=fmtPrice(value,item?.decimals||2);
      let y=series?.priceToCoordinate(value);
      if(!Number.isFinite(y)){
        const span=high-low||1;
        y=10+(high-value)/span*Math.max(20,height-20);
      }
      return {el,y};
    }).sort((a,b)=>a.y-b.y);
    let previous=-100;
    for(const itemPlacement of placements){
      let y=Math.max(13,Math.min(height-13,itemPlacement.y));
      if(y<previous+23)y=previous+23;
      y=Math.min(height-13,y);
      itemPlacement.el.style.top=y+"px";itemPlacement.el.hidden=false;previous=y;
    }
  }

  function zonedParts(date,timeZone){
    const parts=new Intl.DateTimeFormat("en-GB",{timeZone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(date),result={};
    for(const p of parts)if(p.type!=="literal")result[p.type]=Number(p.value);return result;
  }
  function countdownText(milliseconds){
    const total=Math.max(0,Math.ceil(milliseconds/1000)),h=Math.floor(total/3600),m=Math.floor((total%3600)/60),s=total%60;
    return [h,m,s].map(n=>String(n).padStart(2,"0")).join(":");
  }
  function updateCandleCountdown(){
    const node=$("candleCountdownValue");if(!node)return;
    const item=instrument(),interval=activeInterval,now=new Date();let remaining=null;
    if(item?.type==="bist"){
      const p=zonedParts(now,"Europe/Istanbul"),weekday=new Date(Date.UTC(p.year,p.month-1,p.day)).getUTCDay(),minute=p.hour*60+p.minute;
      if(weekday===0||weekday===6||minute<600||minute>=1080){node.textContent="KAPALI";return;}
      if(["1m","5m","15m","30m","1h","4h"].includes(interval)){
        const span={"1m":1,"5m":5,"15m":15,"30m":30,"1h":60,"4h":240}[interval],elapsed=minute-600,close=Math.min(1080,600+(Math.floor(elapsed/span)+1)*span);
        remaining=(close-minute)*60000-p.second*1000;
      }else if(interval==="1d")remaining=(1080-minute)*60000-p.second*1000;
      else{
        const pseudo=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);
        if(interval==="1w"){
          const current=weekday===0?7:weekday,days=(5-current+7)%7;
          remaining=days===0?(1080-minute)*60000-p.second*1000:((days*1440)+(1080-minute))*60000-p.second*1000;
        }else{
          const lastDay=new Date(Date.UTC(p.year,p.month,0)).getUTCDate(),dow=new Date(Date.UTC(p.year,p.month-1,lastDay)).getUTCDay(),lastBusiness=lastDay-(dow===6?1:dow===0?2:0);
          remaining=Date.UTC(p.year,p.month-1,lastBusiness,18,0,0)-pseudo;
        }
      }
    }else{
      const fixed={"1m":60000,"5m":300000,"15m":900000,"30m":1800000,"1h":3600000,"4h":14400000,"1d":86400000};
      if(fixed[interval]){const size=fixed[interval],current=Date.now();remaining=(Math.floor(current/size)+1)*size-current;}
      else if(interval==="1w"){const d=new Date(),day=(d.getUTCDay()+6)%7;remaining=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-day+7)-Date.now();}
      else if(interval==="1M"){const d=new Date();remaining=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)-Date.now();}
    }
    node.textContent=remaining==null?"—":countdownText(remaining);
  }


  function loadPriceAlerts(){try{const v=JSON.parse(localStorage.getItem(ALERTS_KEY)||"[]");return Array.isArray(v)?v.filter(a=>a&&a.id&&a.symbol&&Number.isFinite(Number(a.target))&&ensureInstrument(a.symbol)):[];}catch{return [];}}
  function syncNativeBackgroundAlerts(){
    if(!window.ByboraNative?.syncBackgroundPriceAlerts){nativeBackgroundMonitoringActive=false;return false;}
    const alerts=priceAlerts.map(alert=>{
      const item=instrument(alert.symbol)||ensureInstrument(alert.symbol);
      return {
        id:String(alert.id),symbol:alert.symbol,ticker:alert.ticker||item?.ticker||alert.symbol,
        name:alert.name||item?.name||alert.symbol,direction:alert.direction,target:Number(alert.target),
        active:!!alert.active,triggered:!!alert.triggered,createdAt:Number(alert.createdAt)||Date.now(),
        pair:item?.pair||"",type:item?.type||"",provider:item?.provider||(
          alert.symbol.startsWith("BINANCE-FUTURES:")?"binanceFutures":
          alert.symbol.startsWith("BINANCE:")?"binanceSpot":""),
        decimals:item?.decimals??4,marketGroup:item?.marketGroup||""
      };
    });
    try{
      const started=window.ByboraNative.syncBackgroundPriceAlerts(JSON.stringify(alerts));
      nativeBackgroundMonitoringActive=!!started&&alerts.some(a=>a.active&&!a.triggered);
      return nativeBackgroundMonitoringActive;
    }catch{nativeBackgroundMonitoringActive=false;return false;}
  }
  function restoreNativeBackgroundAlarmState(){
    if(!window.ByboraNative?.getBackgroundPriceAlerts)return;
    try{
      const stored=JSON.parse(window.ByboraNative.getBackgroundPriceAlerts()||"[]");
      if(!Array.isArray(stored)||!stored.length)return;
      const byId=new Map(stored.map(a=>[String(a.id),a]));
      let changed=false;
      priceAlerts=priceAlerts.map(local=>{
        const remote=byId.get(String(local.id));if(!remote)return local;
        const merged={...local};
        ["active","triggered","triggeredAt","triggeredPrice","lastPrice","lastCheckedAt","lastError"].forEach(key=>{
          if(remote[key]!==undefined&&remote[key]!==null&&remote[key]!==merged[key]){merged[key]=remote[key];changed=true;}
        });
        return merged;
      });
      if(changed){
        try{localStorage.setItem(ALERTS_KEY,JSON.stringify(priceAlerts));}catch{}
        renderPriceAlerts();
      }
      const hasActive=stored.some(a=>a.active&&!a.triggered);
      const isRunning=window.ByboraNative?.isBackgroundPriceAlertMonitorRunning?.();
      nativeBackgroundMonitoringActive=hasActive&&isRunning!==false;
    }catch{}
  }
  function savePriceAlerts(){
    try{localStorage.setItem(ALERTS_KEY,JSON.stringify(priceAlerts));}catch{}
    syncNativeBackgroundAlerts();
  }
  function updateAlertCount(){const n=$("alertCount");if(n)n.textContent=String(priceAlerts.filter(a=>a.active).length);}
  function alertPriceText(a){return fmtPrice(Number(a.target),instrument(a.symbol)?.decimals||2);}
  function formatAlarmDateTime(timestamp){
    if(!Number.isFinite(Number(timestamp)))return "";
    return new Intl.DateTimeFormat("tr-TR",{timeZone:"Europe/Istanbul",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).format(new Date(Number(timestamp)));
  }
  function renderPriceAlerts(){
    const host=$("priceAlertList");if(!host)return;host.innerHTML="";
    if(!priceAlerts.length){const empty=document.createElement("div");empty.className="alert-empty";empty.textContent="Henüz fiyat alarmı kurmadın.";host.appendChild(empty);}
    priceAlerts.slice().sort((a,b)=>Number(b.createdAt||0)-Number(a.createdAt||0)).forEach(a=>{
      const item=instrument(a.symbol),row=document.createElement("div");row.className="price-alert-row";
      const copy=document.createElement("div");copy.className="price-alert-copy";
      const title=document.createElement("strong");title.textContent=(a.ticker||item?.ticker||a.symbol)+" · "+(a.direction==="above"?"ÜZERİNE ÇIKARSA":"ALTINA DÜŞERSE");
      const detail=document.createElement("small");
      const state=a.triggered?"TETİKLENDİ":a.active?"AKTİF":"DURAKLATILDI";
      const checked=a.lastCheckedAt?" · Son kontrol "+formatAlarmDateTime(a.lastCheckedAt)+(Number.isFinite(Number(a.lastPrice))?" · "+fmtPrice(Number(a.lastPrice),item?.decimals||2):""):"";
      const triggered=a.triggeredAt?" · Tetiklenme "+formatAlarmDateTime(a.triggeredAt)+(Number.isFinite(Number(a.triggeredPrice))?" · Fiyat "+fmtPrice(Number(a.triggeredPrice),item?.decimals||2):""):"";
      detail.textContent=alertPriceText(a)+" · "+state+triggered+(!a.triggered?checked:"")+(a.lastError&&!a.triggered?" · Son veri hatası":"");copy.append(title,detail);
      const actions=document.createElement("div");actions.className="price-alert-actions";
      if(a.triggered||!a.active){const rearm=document.createElement("button");rearm.type="button";rearm.textContent="Yeniden kur";rearm.addEventListener("click",()=>{a.active=true;a.triggered=false;a.triggeredAt=null;a.triggeredPrice=null;a.lastError=null;savePriceAlerts();renderPriceAlerts();toast("Alarm yeniden kuruldu.");});actions.appendChild(rearm);}
      const remove=document.createElement("button");remove.type="button";remove.className="alert-delete";remove.textContent="Sil";remove.addEventListener("click",()=>{priceAlerts=priceAlerts.filter(x=>x.id!==a.id);savePriceAlerts();renderPriceAlerts();});actions.appendChild(remove);
      row.append(copy,actions);host.appendChild(row);
    });
    const summary=$("alertCountSummary");if(summary)summary.textContent=priceAlerts.filter(a=>a.active).length+" aktif";updateAlertCount();
  }
  function updateAlertPermissionStatus(){const n=$("alertPermissionStatus");if(!n)return;if(!window.ByboraNative){n.textContent="Android bildirim bileşeni bulunamadı.";return;}n.textContent=window.ByboraNative.hasNotificationPermission()?"Android bildirim izni açık. Tetiklenen alarmlar bildirim gönderebilir.":"Bildirim izni kapalı. Alarm tetiklenir ancak Android bildirimi gönderilemez.";}
  function openPriceAlerts(){ $("priceAlertBackdrop").hidden=false;const item=instrument();$("alertSelectedSymbol").textContent=item?item.ticker+" · "+item.name:"Sembol seçilmedi";$("alertPrice").value="";renderPriceAlerts();updateAlertPermissionStatus();}
  function closePriceAlerts(){$("priceAlertBackdrop").hidden=true;}
  function requestAlertNotifications(){if(!window.ByboraNative){toast("Android bildirim desteği bulunamadı.");return;}window.ByboraNative.requestNotificationPermission();setTimeout(updateAlertPermissionStatus,500);setTimeout(updateAlertPermissionStatus,1400);}
  function createPriceAlert(){
    const item=instrument(),target=Number(String($("alertPrice").value).replace(",",".")),direction=$("alertDirection").value;
    if(!item){toast("Önce alarm kuracağın sembolü aç.");return;}if(!Number.isFinite(target)||target<=0){toast("Geçerli bir fiyat seviyesi gir.");return;}
    priceAlerts.unshift({id:Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8),symbol:item.id,ticker:item.ticker,name:item.name,direction,target,active:true,triggered:false,createdAt:Date.now()});
    savePriceAlerts();renderPriceAlerts();$("alertPrice").value="";
    if(!nativeBackgroundMonitoringActive){
      if(window.ByboraNative?.hasNotificationPermission?.())toast(item.ticker+" alarmı kuruldu. Arka plan izleme başlatılıyor.");
      else {toast("Alarm kuruldu. Uygulama kapalıyken bildirim için Android bildirim iznini aç.");requestAlertNotifications();}
    }else toast(item.ticker+" alarmı kuruldu; arka planda izleniyor.");
  }
  async function fetchAlarmQuoteWithRetry(symbol){
    let errorText="Fiyat verisi alınamadı.";
    for(let attempt=0;attempt<3;attempt++){
      try{
        const quote=await fetchQuote(symbol),price=Number(quote?.lastPrice??quote?.price??quote?.close);
        if(Number.isFinite(price))return {quote,price,error:null};
        errorText="Veri sağlayıcı geçerli son fiyat döndürmedi.";
      }catch(error){errorText=error?.message||errorText;}
      if(attempt<2)await new Promise(resolve=>setTimeout(resolve,350*(attempt+1)));
    }
    return {quote:null,price:null,error:errorText};
  }
  async function checkPriceAlerts(){
    if(alertPollBusy||document.hidden)return;
    restoreNativeBackgroundAlarmState();
    if(nativeBackgroundMonitoringActive)return;
    const active=priceAlerts.filter(a=>a.active&&!a.triggered&&ensureInstrument(a.symbol));if(!active.length)return;
    alertPollBusy=true;
    try{
      const unique=[...new Set(active.map(a=>a.symbol))],results=new Map();let cursor=0;
      const worker=async()=>{
        while(cursor<unique.length){
          const symbol=unique[cursor++],result=await fetchAlarmQuoteWithRetry(symbol);
          results.set(symbol,result);
        }
      };
      await Promise.all(Array.from({length:Math.min(3,unique.length)},()=>worker()));
      const checkedAt=Date.now();let changed=false,triggeredCount=0;
      for(const alert of active){
        const result=results.get(alert.symbol);alert.lastCheckedAt=checkedAt;
        if(!result||!Number.isFinite(result.price)){alert.lastError=result?.error||"Fiyat verisi alınamadı.";changed=true;continue;}
        const price=result.price;alert.lastPrice=price;alert.lastError=null;changed=true;
        const hit=alert.direction==="above"?price>=Number(alert.target):price<=Number(alert.target);
        if(!hit)continue;
        alert.active=false;alert.triggered=true;alert.triggeredAt=checkedAt;alert.triggeredPrice=price;triggeredCount++;
        const item=instrument(alert.symbol),message=(alert.ticker||item?.ticker||alert.symbol)+" "+(alert.direction==="above"?"üstüne çıktı":"altına düştü")+" · Alarm: "+alertPriceText(alert)+" · Son fiyat: "+fmtPrice(price,item?.decimals||2)+" · "+formatAlarmDateTime(checkedAt);
        try{if(window.ByboraNative&&window.ByboraNative.hasNotificationPermission())window.ByboraNative.showPriceAlertNotification(alert.ticker||item?.ticker||alert.symbol,message);}catch{}
      }
      if(changed){savePriceAlerts();renderPriceAlerts();}
      if(triggeredCount)toast(triggeredCount+" fiyat alarmı tetiklendi.");
    }finally{alertPollBusy=false;}
  }
  function startPriceAlertPolling(){
    if(alertPollTimer)clearInterval(alertPollTimer);
    checkPriceAlerts().catch(()=>{});
    alertPollTimer=setInterval(()=>checkPriceAlerts().catch(()=>{}),15000);
    if(nativeAlertRestoreTimer)clearInterval(nativeAlertRestoreTimer);
    nativeAlertRestoreTimer=setInterval(()=>{if(!document.hidden)restoreNativeBackgroundAlarmState();},5000);
  }

  function closeAndResetMarketStreams(){
    clearTimeout(binanceSocketReconnectTimer);binanceSocketReconnectTimer=null;
    clearTimeout(binanceSocketRotationTimer);binanceSocketRotationTimer=null;
    const binance=binanceMarketSocket;binanceMarketSocket=null;binanceActiveStreams.clear();
    if(binance){binance.onclose=null;binance.onerror=null;try{binance.close(1001,"network recovery");}catch{}}
    binanceSocketRetryDelay=1000;binanceSocketLastMessageAt=0;
    clearTimeout(twelveDataReconnectTimer);twelveDataReconnectTimer=null;
    clearInterval(twelveDataHeartbeatTimer);twelveDataHeartbeatTimer=null;
    const twelve=twelveDataSocket;twelveDataSocket=null;twelveDataSubscriptionSignature="";
    if(twelve){twelve.onclose=null;twelve.onerror=null;try{twelve.close(1001,"network recovery");}catch{}}
    clearTimeout(biQuoteReconnectTimer);biQuoteReconnectTimer=null;
    const biquote=biQuoteConnection;biQuoteConnection=null;biQuoteConnected=false;biQuoteSubscribedSymbols.clear();
    biQuoteRetryDelay=1000;
    if(biquote){try{biquote.stop().catch(()=>{});}catch{}}
  }
  async function recoverMarketConnections(forceRestart=false){
    if(networkRecoveryBusy||(!navigator.onLine&&nativeNetworkOnline!==true))return;
    const now=Date.now();
    if(!forceRestart&&now-lastNetworkRecoveryAt<4000)return;
    networkRecoveryBusy=true;lastNetworkRecoveryAt=now;nativeNetworkOnline=true;
    clearTimeout(networkRecoveryTimer);networkRecoveryTimer=null;
    try{
      if(forceRestart)closeAndResetMarketStreams();
      await loadMarketCatalogs().catch(()=>{});
      syncBinanceLiveSubscriptions();syncTwelveDataSubscriptions();syncBiQuoteSubscriptions();
      await refreshWatchlistQuotes().catch(()=>{});
      if(activeWorkspaceId)await loadWorkspaceChart();
      else await loadChart(true);
      await checkPriceAlerts().catch(()=>{});
      setStatus("PİYASA BAĞLANTILARI YENİLENDİ","good");
    }catch(error){
      setStatus("BAĞLANTI YENİDEN DENENİYOR","warn");
      networkRecoveryTimer=setTimeout(()=>recoverMarketConnections(true),2500);
    }finally{networkRecoveryBusy=false;}
  }
  function handleNativeNetworkChange(online){
    const previousState=nativeNetworkOnline;
    nativeNetworkOnline=!!online;
    if(!online){
      setStatus("İNTERNET BAĞLANTISI YOK","warn");
      setBiQuoteState("İNTERNET BEKLENİYOR",false);
      return;
    }
    clearTimeout(networkRecoveryTimer);
    const restored=previousState!==true;
    networkRecoveryTimer=setTimeout(()=>recoverMarketConnections(restored),500);
  }
  function handleAppResume(){
    restoreNativeBackgroundAlarmState();
    syncNativeBackgroundAlerts();
    recoverMarketConnections(true);
    if(!document.hidden)checkPriceAlerts().catch(()=>{});
  }
  function updateClock() {
    $("clock").textContent=fmtTime();
  }

  function init() {
    migrateChartViewportOnce();
    bindEvents();
    hideMessage();
    setStatus("","idle");
    loadWatchQuoteCache();
    window.byBoraAlertPermissionChanged=()=>{
      updateAlertPermissionStatus();
      syncNativeBackgroundAlerts();
    };
    window.byBoraSyncBackgroundAlerts=syncNativeBackgroundAlerts;
    window.byBoraNetworkChanged=handleNativeNetworkChange;
    window.byBoraAppResumed=handleAppResume;
    window.handleWatchlistImport=handleWatchlistImport;
    window.handleWorkspaceImport=handleWorkspaceImport;
    updateWatchlist();
    renderLayouts();
    renderMovingAverageControls();
    renderStudyChips();
    $("macdFast").value=macdParams.fast;
    $("macdSlow").value=macdParams.slow;
    $("macdSignal").value=macdParams.signal;
    $("stochRsiLength").value=stochRsiParams.rsi;
    $("stochRsiWindow").value=stochRsiParams.stoch;
    $("stochRsiK").value=stochRsiParams.k;
    $("stochRsiD").value=stochRsiParams.d;
    $("bbPeriod").value=overlayParams.bb;
    $("bbDeviation").value=overlayParams.deviation;
    const key=getIstfinKey();
    $("istfinApiKey").value=key;
    $("istfinState").textContent=key?"KAYITLI":"AYARLANMADI";
    $("istfinState").classList.toggle("ready",!!key);
    const item=instrument();
    renderInstrumentHeader(item,null,null);
    if (window.LightweightCharts) loadChart();
    else {
      setStatus("","warn");
      let tries=0;
      const timer=setInterval(()=>{
        tries++;
        if(window.LightweightCharts){clearInterval(timer);loadChart();}
        else if(tries>16){clearInterval(timer);setMessage("Grafik motoru yüklenemedi","Grafik kitaplığı 4 saniye içinde başlatılamadı. Tekrar yüklemeyi dene.","reload");setStatus("GRAFİK MOTORU YOK","warn");}
      },250);
    }
    updateClock();setInterval(updateClock,1000);
    restoreNativeBackgroundAlarmState();
    renderPriceAlerts();renderWorkspaceNav();syncNativeBackgroundAlerts();startPriceAlertPolling();
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkPriceAlerts().catch(()=>{});});
    updateCandleCountdown();candleCountdownTimer=setInterval(updateCandleCountdown,1000);
    loadMarketCatalogs().catch(()=>{});
    refreshWatchlistQuotes().catch(()=>{});
    syncBiQuoteSubscriptions();
    biQuoteSnapshotTimer=setInterval(()=>{if(!document.hidden)refreshActiveBiQuoteSnapshot();},BIQUOTE_ACTIVE_SNAPSHOT_MS);
    watchQuoteTimer=setInterval(()=>refreshWatchlistQuotes().catch(()=>{}),7000);
    activeQuoteTimer=setInterval(()=>refreshActiveQuote().catch(()=>{}),5000);
    document.addEventListener("visibilitychange",()=>{
      if(!document.hidden)handleAppResume();
    });
    window.addEventListener("offline",()=>handleNativeNetworkChange(false));
    window.addEventListener("online",()=>handleNativeNetworkChange(true));
    window.byBoraNetworkChanged=handleNativeNetworkChange;
    window.byBoraAppResumed=handleAppResume;
    window.byBoraSyncBackgroundAlerts=syncNativeBackgroundAlerts;
    window.addEventListener("pagehide",()=>{clearTimeout(binanceSocketReconnectTimer);clearTimeout(binanceSocketRotationTimer);const socket=binanceMarketSocket;binanceMarketSocket=null;if(socket){socket.onclose=null;try{socket.close(1000,"page hidden");}catch{}}clearTimeout(twelveDataReconnectTimer);clearInterval(twelveDataHeartbeatTimer);const td=twelveDataSocket;twelveDataSocket=null;if(td){td.onclose=null;try{td.close(1000,"page hidden");}catch{}}clearTimeout(biQuoteReconnectTimer);clearInterval(biQuoteSnapshotTimer);clearInterval(activeQuoteTimer);clearInterval(watchQuoteTimer);const bq=biQuoteConnection;biQuoteConnection=null;biQuoteConnected=false;if(bq)bq.stop().catch(()=>{});});
  }

  document.addEventListener("DOMContentLoaded",init);
})();