import { launch } from "@cloudflare/playwright";

export default {
  async fetch(request: Request, env: any): Promise<Response> {
    const url = new URL(request.url);
    const targetUrl = url.searchParams.get("target");

    // إذا لم يتم إدخال رابط، اعرض صفحة HTML تحتوي على الزر
    if (!targetUrl) {
      const html = `<!DOCTYPE html>
      <html lang="ar" dir="rtl">
      <head>
          <meta charset="UTF-8">
          <title>مشغل Playwright السحابي</title>
          <style>
              body { font-family: Tahoma, sans-serif; text-align: center; margin-top: 50px; background: #f9f9f9; }
              input { padding: 10px; width: 320px; font-size: 16px; border: 1px solid #ccc; border-radius: 5px; }
              button { padding: 10px 20px; font-size: 16px; cursor: pointer; background: #f6821f; color: white; border: none; border-radius: 5px; font-weight: bold; }
              button:hover { background: #d86d17; }
              #result { margin-top: 20px; }
          </style>
      </head>
      <body>
          <h2>مشغل المتصفح السحابي عبر Cloudflare Playwright</h2>
          <p>اكتب أي رابط لتفتحه عبر المتصفح وتلتقط له صورة:</p>
          <input type="text" id="urlInput" placeholder="https://example.com" value="https://example.com">
          <br><br>
          <button onclick="openBrowser()">اضغط لفتح الموقع وتصويره</button>
          <div id="result"></div>

          <script>
              async function openBrowser() {
                  const targetUrl = document.getElementById('urlInput').value;
                  const resultDiv = document.getElementById('result');
                  resultDiv.innerHTML = "جاري فتح المتصفح عبر Playwright، انتظر قليلاً...";

                  try {
                      const response = await fetch('/?target=' + encodeURIComponent(targetUrl));
                      if (!response.ok) throw new Error("فشل تنفيذ الطلب من السيرفر");

                      const blob = await response.blob();
                      const imgUrl = URL.createObjectURL(blob);

                      resultDiv.innerHTML = '<h3>نتيجة تصفح الموقع:</h3><br><img src="' + imgUrl + '" style="max-width:90%; border:1px solid #ccc; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);" />';
                  } catch (error) {
                      resultDiv.innerHTML = "حدث خطأ: " + error.message;
                  }
              }
          </script>
      </body>
      </html>`;

      return new Response(html, {
        headers: { "Content-Type": "text/html;charset=UTF-8" },
      });
    }

    try {
      // تشغيل المتصفح سحابياً باستخدام Playwright
      const browser = await launch(env.MYBROWSER);
      const page = await browser.newPage();

      await page.goto(targetUrl);
      const img = await page.screenshot();
      await browser.close();

      return new Response(img, {
        headers: {
          "Content-Type": "image/png",
        },
      });
    } catch (e: any) {
      return new Response(`Error: ${e.message}`, { status: 500 });
    }
  },
};
