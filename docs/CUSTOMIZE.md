# 実案件に転用するときの差し替えチェックリスト

見本の3サイトを、実際のお店のホームページに作り替えるときに、確認・差し替える項目です。

## 1. 必ず差し替えるもの
| 項目 | 見本での扱い | 実案件での扱い |
|---|---|---|
| 店名・ロゴ・ファビコン | 架空(「みほん」) | 依頼主の名前とロゴ |
| 住所・道順・地図 | 架空。地図は枠だけ | 本物の住所。地図(埋め込み)を `.map__box` の中に入れる |
| 電話番号 | `<span class="tel-sample">` で表示のみ。発信できない | `<a href="tel:03...">` に変える。ヘッダー・サイドバー・固定ボタンも同様 |
| 予約・問い合わせ先 | `<button data-sample-action>` が説明を出すだけ | 予約システムのURLへの `<a class="btn" href="...">` に変える |
| 問い合わせフォーム | `form[data-sample]` は確認だけで送信しない | `data-sample` と `method="dialog"` を外し、送信先(フォーム用サービスなど)を設定する |
| 料金・メニュー | 見本の金額 | 依頼主に確認した金額と、追加料金の条件 |
| 営業時間・定休日 | 見本 | 依頼主に確認した内容 |
| 写真 | イラスト(`img/*.svg`) | お店で撮影した写真。`alt` を内容に合わせて書く |

## 2. 資格・認証・保険(整備工場など)
- 依頼主に、証書や番号を確認してから載せる。確認できないものは載せない。
- 見本にある「【見本】」の表記と注意書きを、必ず消す。

## 3. 公開前の設定
1. `<meta name="robots" content="noindex">` を削除する(実店舗のページは検索に載せる)。
2. `<title>`、`<meta name="description">` を、お店の内容に書き直す。
3. `canonical` と `og:url`、`og:image` に、公開後のURLを書く。`og:image` は 1200×630 の画像を用意する。
4. 構造化データ(下のひな形)を、本物の情報だけで書いて `<head>` に入れる。**架空の情報は入れない。**
5. `.sample`(見本の帯)を削除する。

### 構造化データのひな形(実案件用)
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HairSalon",            /* 喫茶店: CafeOrCoffeeShop / 整備工場: AutoRepair */
  "name": "【店名】",
  "url": "https://【公開URL】/",
  "image": "https://【公開URL】/img/og.png",
  "telephone": "+81-【市外局番から】",
  "address": {"@type": "PostalAddress", "postalCode": "【郵便番号】", "addressRegion": "【都道府県】", "addressLocality": "【市区町村】", "streetAddress": "【番地】", "addressCountry": "JP"},
  "openingHoursSpecification": [
    {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Wednesday","Thursday","Friday","Saturday","Sunday"], "opens": "10:00", "closes": "19:00"}
  ]
}
</script>
```
定休日を営業時間に含めないこと。ページの表記と一致させる。

## 4. 構成
- 共通のCSS・JSは `assets/` にある。サイト固有の見た目は、各サイトの `style.css`(色と書体は先頭の `:root`)。
- 新しい業種を足すときは、`salon/` などのフォルダをコピーして、`style.css` の `:root` を書き換える。

## 5. ポートフォリオ(トップページ)のプロフィールURL
- 依頼サイト(CrowdWorks・ココナラ・ランサーズ)に登録したら、`assets/js/profile-links.js` の `url` に、プロフィールページのURL(`https://` で始まるもの)を書く。
- 空のままのサービスは、トップページに表示されない。すべて空なら、リンクの欄ごと表示されない。
- 実在しないURLや連絡先は、書かない。
