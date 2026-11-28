SAHRINGAN: Gold Flow Indicator (XAUUSD)

SAHRINGAN reads the market using three things: price trend, volume, and the balance between buyers and sellers. It prints a BUY or SELL label on your candles only when all of them agree. The goal is fewer, more selective signals instead of a label on every move.

What it shows

Buyers % vs Sellers % pane: A green line for estimated buying pressure and a red line for estimated selling pressure over a rolling lookback (14 bars by default), with a dashed 50% midline. When the green line is well above the midline and rising, buyers are in control. When the red line leads, sellers are.
BUY / SELL labels on the chart: A green BUY label appears below the candle and a red SELL label above it, once per setup, so signals don't repeat on every bar.

How a signal is built

A BUY label needs all of these to line up:

Trend: the fast EMA (21) is above the slow EMA (50) and price is above the slow EMA.
Pressure: buyers make up at least 55% of the estimated volume, and the current candle's net flow is positive.
Volume: the current bar's volume is at least 1.3x the 20-bar average.
Momentum: RSI is above 50 but not overheated (below 75).
Value: price is above the daily VWAP.

A SELL label is the mirror image: downtrend, seller pressure of at least 55%, a volume spike, RSI between 25 and 50, and price below the daily VWAP.

Settings

Everything is adjustable in the Inputs tab: EMA lengths, buyer/seller lookback, volume average length and spike multiplier, the buyer and seller percentage thresholds, RSI length, and the label colors. To get more signals, lower the volume multiplier or the thresholds. For fewer, stricter signals, raise them.

Best used on

XAUUSD (gold) on the 15-minute to 1-hour charts, though the logic works on other instruments with volume data. Use it as a confirmation tool alongside your own levels, session timing, and risk management.

Important notes

Spot gold and forex feeds report tick volume, not true exchange volume. The buyer/seller split is therefore an estimate based on where each candle closes within its range. It shows the pressure in the data, not real order-book flow.
This indicator uses only public price and volume data. It does not use or claim any non-public or institutional information.
No indicator predicts the market. Signals can be wrong, and past behavior doesn't guarantee future results. Test it in Bar Replay on historical gold data, and always use a stop loss and position sizing that fit your account's risk limits.
This is a trading tool and educational resource, not financial advice.
