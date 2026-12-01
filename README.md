# TNT Software website

## Contact form setup

1. Register a reCAPTCHA v2 checkbox key for the production hostname in the [Google reCAPTCHA admin console](https://www.google.com/recaptcha/admin).
2. Set the public site key in `js/contact-config.js`.
3. In EmailJS, open template `template_s1tq3lh`, select **Settings**, enable **reCAPTCHA V2 verification**, and enter the matching secret key there. Keep the secret in EmailJS.
4. Deploy the changes and check that the template rejects a missing or invalid token and delivers a message after a completed challenge. The forms remain disabled until the CAPTCHA widget loads.

## Search Console

The canonical URLs, social metadata, structured data, sitemap, and robots file use `https://tnt-software.com`. If the live hostname differs, update those URLs together before deploying.

Publish `sitemap.xml` and `robots.txt` at the site root. In Google Search Console, open the verified property and submit `https://tnt-software.com/sitemap.xml` under **Sitemaps**. [Google sitemap documentation](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
