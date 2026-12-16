# Beep or Voice 實驗網頁

- 網站：https://qwe111370-del.github.io/beep-or-voice/
- 資料試算表：https://docs.google.com/spreadsheets/d/1rkW6gPLvWBgbNmHhd3bxqQMNlpegrKXEKeNiCunWQiQ/edit（工作表 `data`）
- 主持人畫面：https://qwe111370-del.github.io/beep-or-voice/?admin（多顯示條件順序、聲音試聽、設定、資料區）
- 更新網頁：改 `index.html` 後 `git push`，約 1 分鐘後生效。

- `index.html`：實驗網頁（原 `Beep_or_Voice_game.html`，加上雲端自動上傳）。
- `apps_script/Code.gs`：貼進 Google 試算表的 Apps Script，負責接收資料。

## 一、建立雲端試算表（約 3 分鐘）

1. 到 Google 雲端硬碟新建一份試算表，例如命名為「Beep or Voice 資料」。
2. 選單「擴充功能 → Apps Script」，把編輯器裡原本的內容全部刪掉，貼上 `apps_script/Code.gs` 的全部內容，按儲存。
3. 右上角「部署 → 新增部署作業」→ 齒輪選「網頁應用程式」：
   - 執行身分：**我**
   - 誰可以存取：**所有人**
4. 按「部署」，第一次會要求授權（選自己的帳號 →「進階」→「前往（不安全）」→ 允許）。
5. 複製「網頁應用程式網址」（`https://script.google.com/macros/s/…/exec`），填進 `index.html` 的 `CLOUD_URL`。

之後若修改 Code.gs，要用「部署 → 管理部署作業 → 編輯 → 版本：新版本」，網址才會維持不變。

## 二、資料怎麼存

- 每完成一回合：存在受測者瀏覽器（localStorage）＋上傳到試算表的 `data` 工作表。
- 斷線時先排隊，恢復連線後自動補傳（每 30 秒重試）。
- 最後偏好題答完，會把該受測者 6 回合以同一個 `row_id` 覆寫，補上偏好欄位，不會重複。
- 網頁本身不提供讀取雲端資料的功能；要看全部資料請直接打開試算表。
