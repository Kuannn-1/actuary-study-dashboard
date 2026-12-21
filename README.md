# 精算師 2 年學習 Dashboard

提供精算師考試與基礎補強的兩年學習路線，協助追蹤學習、考試準備與複習進度。

網站：https://kuannn-1.github.io/actuary-study-dashboard/

## 功能

- 查看兩年學習路線與里程碑，依目前日期提示學習階段
- 總進度統計里程碑、基礎清單與精算英文單字；每週節奏和每日英文各自顯示進度
- 每週節奏於週一重置、每日英文於隔日重置，不影響長期進度、錯題和筆記
- 查看建議書單與做題方法
- 記錄、檢視、編輯、搜尋及刪除錯題
- 撰寫學習筆記，並記住上次停留的分頁
- 匯出勾選狀態、錯題與筆記為 JSON；可選擇 JSON 備份匯入還原
- 使用 Google 登入，透過 Firestore 在裝置間同步學習資料
- 清除本機保存的所有學習進度、錯題與筆記

## 資料保存、同步與備份

未登入時，勾選狀態、錯題和筆記只保存在目前瀏覽器的 `localStorage`（儲存鍵：`actuaryDashV2`）。登入 Google 後，資料同步至 Firestore 的 `users/{uid}` 文件。登入時若雲端尚無資料，會上傳目前裝置資料；若兩邊資料不同，頁面會要求選擇使用雲端資料或以目前裝置資料覆蓋雲端。

登入後每次修改會先寫入本機 `localStorage`，再延遲約 500 毫秒寫入 Firestore。Firestore 啟用 IndexedDB 持久快取與多分頁支援；離線時修改會留在本機佇列，恢復連線後由 SDK 自動送出，並用即時監聽更新其他裝置。登出會停止監聽，不會刪除本機或雲端資料。同步狀態會顯示同步中、已同步、離線或同步失敗。

Google 登入與 Firestore 需要在 Firebase Console 啟用 Google Authentication provider、設定允許的授權網域，並部署 Firestore Security Rules。規則應限制登入使用者只能讀寫自己的 `users/{uid}` 文件；前端 Firebase 設定中的 API key 是用來識別 Firebase 專案的公開設定，不可用它取代資料庫安全規則。

定期按「匯出 JSON」下載備份檔，並自行保存在安全位置。匯入時選擇備份檔並確認覆蓋；登入狀態下匯入內容也會同步至雲端。格式錯誤的檔案不會清除原有資料。使用「清除所有本機進度」會清空目前儲存的學習資料；登入時也會把空白狀態同步至雲端。

## 加入手機主畫面

網站需透過 HTTPS 開啟，才能安裝並使用離線 App shell。

- **Android Chrome：**開啟網站後，點頁首的「加入主畫面」（若瀏覽器顯示安裝提示），或開啟 Chrome 選單並選擇「安裝應用程式」／「新增至主畫面」。
- **iPhone Safari：**開啟網站，點「分享」按鈕，再選「加入主畫面」。iPhone Safari 不支援頁面內的安裝提示按鈕，因此會使用 Safari 自己的分享選單。

App shell、manifest 和圖示會離線快取；導覽優先連線，無網路時回到已快取的首頁。Firebase Authentication、Firestore 與 Google 登入請求不會由 service worker 快取。
