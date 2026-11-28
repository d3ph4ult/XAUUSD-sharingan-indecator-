// XAUUSD Flow Indicator (Overlay switch OFF)
// Pane: estimated Buyers % vs Sellers % + 50% midline.
// Candles: BUY / SELL labels when trend + volume spike + buyer/seller pressure + RSI + VWAP all agree.
// Note: spot gold volume is tick volume, so the buyer/seller split is an estimate.
return {
    minValue: 0,
    maxValue: 100,
    figures: [
        { key: 'buyPct', type: 'line', title: 'Buyers %: ', styles: ({ indicator }) => ({ color: indicator.extendData?.inputs?.buyColor || '#26a69a', size: 1.5 }) },
        { key: 'sellPct', type: 'line', title: 'Sellers %: ', styles: ({ indicator }) => ({ color: indicator.extendData?.inputs?.sellColor || '#ef5350', size: 1.5 }) },
        { key: 'mid', type: 'line', title: 'Mid: ', styles: () => ({ color: '#888888', size: 1, dashedValue: [4, 4] }) },
    ],

    calc(dataList, indicator) {
        const inp = indicator.extendData?.inputs || {};
        const fastLen = inp.fastLen ?? 21;
        const slowLen = inp.slowLen ?? 50;
        const flowLen = inp.flowLen ?? 14;
        const volLen = inp.volLen ?? 20;
        const volMult = inp.volMult ?? 1.3;
        const buyThresh = inp.buyThresh ?? 55;
        const sellThresh = inp.sellThresh ?? 55;
        const rsiLen = inp.rsiLen ?? 14;

        const n = dataList.length;
        const C = dataList.map((b) => b.close);
        const H = dataList.map((b) => b.high);
        const L = dataList.map((b) => b.low);
        const V = dataList.map((b) => b.volume || 0);

        const ema = (arr, len) => {
            const k = 2 / (len + 1);
            const out = [];
            arr.forEach((v, i) => { out[i] = i === 0 ? v : v * k + out[i - 1] * (1 - k); });
            return out;
        };
        const rma = (arr, len) => {
            const out = [];
            arr.forEach((v, i) => { out[i] = i === 0 ? v : (out[i - 1] * (len - 1) + v) / len; });
            return out;
        };

        const emaF = ema(C, fastLen);
        const emaS = ema(C, slowLen);

        // Estimated buy / sell volume from where each candle closes inside its range
        const buyVol = [], sellVol = [];
        for (let i = 0; i < n; i++) {
            const r = H[i] - L[i];
            buyVol[i] = r > 0 ? (V[i] * (C[i] - L[i])) / r : V[i] * 0.5;
            sellVol[i] = V[i] - buyVol[i];
        }

        // RSI
        const gains = C.map((c, i) => (i > 0 ? Math.max(c - C[i - 1], 0) : 0));
        const losses = C.map((c, i) => (i > 0 ? Math.max(C[i - 1] - c, 0) : 0));
        const aG = rma(gains, rsiLen), aL = rma(losses, rsiLen);

        // Daily VWAP (resets each UTC day)
        const vwap = [];
        let cumPV = 0, cumV = 0, day = null;
        for (let i = 0; i < n; i++) {
            const d = Math.floor(dataList[i].timestamp / 86400000);
            if (d !== day) { day = d; cumPV = 0; cumV = 0; }
            const tp = (H[i] + L[i] + C[i]) / 3;
            cumPV += tp * V[i]; cumV += V[i];
            vwap[i] = cumV > 0 ? cumPV / cumV : tp;
        }

        const warm = Math.max(slowLen, flowLen, volLen, rsiLen) + 1;
        const buyCond = [], sellCond = [];
        const rows = [];

        for (let i = 0; i < n; i++) {
            if (i < warm) { buyCond[i] = false; sellCond[i] = false; rows.push({}); continue; }

            let sB = 0, sS = 0;
            for (let j = i - flowLen + 1; j <= i; j++) { sB += buyVol[j]; sS += sellVol[j]; }
            const tot = sB + sS;
            const buyPct = tot > 0 ? (sB / tot) * 100 : 50;
            const sellPct = 100 - buyPct;

            let vs = 0;
            for (let j = i - volLen + 1; j <= i; j++) vs += V[j];
            const volSpike = V[i] > (vs / volLen) * volMult;

            const delta = buyVol[i] - sellVol[i];
            const rs = aL[i] === 0 ? 100 : aG[i] / aL[i];
            const rsi = 100 - 100 / (1 + rs);

            const up = emaF[i] > emaS[i] && C[i] > emaS[i];
            const down = emaF[i] < emaS[i] && C[i] < emaS[i];

            buyCond[i] = up && buyPct >= buyThresh && delta > 0 && volSpike && rsi > 50 && rsi < 75 && C[i] > vwap[i];
            sellCond[i] = down && sellPct >= sellThresh && delta < 0 && volSpike && rsi < 50 && rsi > 25 && C[i] < vwap[i];

            let signal = 0;
            if (buyCond[i] && !buyCond[i - 1]) signal = 1;
            else if (sellCond[i] && !sellCond[i - 1]) signal = -1;

            rows.push({ buyPct, sellPct, mid: 50, signal });
        }
        return rows;
    },

    draw(args) {
        const rows = args.indicator.result;
        const bars = args.chart.getDataList();
        const { buyColor = '#26a69a', sellColor = '#ef5350' } = args.indicator.extendData?.inputs || {};
        const { from, to } = bv.visibleBars(args, bars);
        for (let i = from; i <= to; i++) {
            const signal = rows[i]?.signal;
            if (!signal) continue;
            // BUY below the low, SELL above the high
            bv.label(args, {
                index: i,
                price: signal > 0 ? bars[i].low : bars[i].high,
                text: signal > 0 ? 'BUY' : 'SELL',
                color: '#ffffff',
                background: signal > 0 ? buyColor : sellColor,
                align: 'center',
                baseline: signal > 0 ? 'top' : 'bottom',
                offsetY: signal > 0 ? 6 : -6,
                forceOverlay: true,
            });
        }
        return false; // keep the pane lines
    },
};
