# Supabase Auth Email Templates

Supabase Auth uses one template per email type for the whole project. Each template below puts Swahili first and English below it. Paste the subject and HTML into the corresponding template in the Supabase dashboard.

No expiry duration is included because the active Supabase token expiry setting has not been verified.

The application sets `emailRedirectTo` to a locale-prefixed `/sw/auth/confirm` or `/en/auth/confirm` URL with a validated `next` and a non-authoritative `intent`. Templates append the Supabase token hash and OTP type to that URL. In HTML `href` attributes, query separators are written as `&amp;`; the visible/plain-text URL uses literal `&` separators so a copied link remains a valid URL.

## Confirm signup

**Subject:** Thibitisha barua pepe yako / Confirm your email

```html
<!doctype html>
<html lang="sw">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Thibitisha barua pepe yako / Confirm your email</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f5f5f5; color: #333333; font-family: Arial, Helvetica, sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width: 100%; background-color: #f5f5f5;">
      <tr>
        <td align="center" style="padding: 24px 12px;">
          <table role="presentation" width="560" cellspacing="0" cellpadding="0" border="0" style="width: 100%; max-width: 560px; background-color: #ffffff; border: 1px solid #e6e6e6; border-radius: 8px;">
            <tr>
              <td style="padding: 28px 24px; color: #333333; font-size: 16px; line-height: 1.55;">
                <p style="margin: 0 0 8px; font-size: 20px; font-weight: bold;">ZiaXpress</p>
                <p style="margin: 0 0 12px;">Karibu ZiaXpress. Thibitisha barua pepe yako kwa kubofya kitufe hapa chini.</p>
                <p style="margin: 0 0 20px;">Hii itathibitisha anwani yako na kukamilisha usajili.</p>
                <p style="margin: 0 0 20px;">Welcome to ZiaXpress. Confirm your email by selecting the button below.</p>
                <p style="margin: 0 0 24px;">This will verify your address and complete your registration.</p>
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 0 16px;">
                  <tr>
                    <td align="center" bgcolor="#F7931E" style="border-radius: 6px; background-color: #F7931E;">
                      <a href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=email" style="display: inline-block; padding: 14px 22px; border-radius: 6px; color: #333333; font-size: 16px; font-weight: bold; line-height: 1.3; text-align: center; text-decoration: none;">Thibitisha barua pepe<br />Confirm email</a>
                    </td>
                  </tr>
                </table>
                <p style="margin: 0 0 6px; font-size: 13px;">Ikiwa kitufe hakifanyi kazi, fungua kiungo hiki:</p>
                <p style="margin: 0 0 16px; font-size: 13px; word-break: break-all;"><a href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=email" style="color: #333333;">{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email</a></p>
                <p style="margin: 0 0 6px; font-size: 13px;">If the button does not work, open this link:</p>
                <p style="margin: 0 0 20px; font-size: 13px; word-break: break-all;"><a href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=email" style="color: #333333;">{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email</a></p>
                <p style="margin: 0 0 6px; font-size: 13px;">Ikiwa hukuomba akaunti, puuza ujumbe huu.</p>
                <p style="margin: 0; font-size: 13px;">If you did not request this, ignore this email.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
```

## Reset password

**Subject:** Weka upya nenosiri lako / Reset your password

```html
<!doctype html>
<html lang="sw">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Weka upya nenosiri lako / Reset your password</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f5f5f5; color: #333333; font-family: Arial, Helvetica, sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width: 100%; background-color: #f5f5f5;">
      <tr>
        <td align="center" style="padding: 24px 12px;">
          <table role="presentation" width="560" cellspacing="0" cellpadding="0" border="0" style="width: 100%; max-width: 560px; background-color: #ffffff; border: 1px solid #e6e6e6; border-radius: 8px;">
            <tr>
              <td style="padding: 28px 24px; color: #333333; font-size: 16px; line-height: 1.55;">
                <p style="margin: 0 0 8px; font-size: 20px; font-weight: bold;">ZiaXpress</p>
                <p style="margin: 0 0 12px;">Umeomba kuweka upya nenosiri la akaunti yako ya ZiaXpress.</p>
                <p style="margin: 0 0 20px;">Tumia kitufe hapa chini kuchagua nenosiri jipya.</p>
                <p style="margin: 0 0 12px;">You requested a password reset for your ZiaXpress account.</p>
                <p style="margin: 0 0 24px;">Use the button below to choose a new password.</p>
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 0 16px;">
                  <tr>
                    <td align="center" bgcolor="#F7931E" style="border-radius: 6px; background-color: #F7931E;">
                      <a href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=recovery" style="display: inline-block; padding: 14px 22px; border-radius: 6px; color: #333333; font-size: 16px; font-weight: bold; line-height: 1.3; text-align: center; text-decoration: none;">Weka upya nenosiri<br />Reset password</a>
                    </td>
                  </tr>
                </table>
                <p style="margin: 0 0 6px; font-size: 13px;">Ikiwa kitufe hakifanyi kazi, fungua kiungo hiki:</p>
                <p style="margin: 0 0 16px; font-size: 13px; word-break: break-all;"><a href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=recovery" style="color: #333333;">{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=recovery</a></p>
                <p style="margin: 0 0 6px; font-size: 13px;">Ikiwa hukuomba kuweka upya nenosiri, puuza ujumbe huu.</p>
                <p style="margin: 0; font-size: 13px;">If you did not request this, ignore this email.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
```
