import type { Messages } from "./en";

/**
 * Japanese.
 *
 * Written in です・ます体 — polite but not 尊敬語, which is the register a
 * Japanese company site uses for prospective clients. The tone is deliberately
 * plainer than the English: the English leans on rhythm and understatement,
 * which reads as evasive rather than confident in Japanese business writing.
 *
 * NEEDS A NATIVE REVIEW before this locale is linked publicly.
 */
export const ja: Messages = {
  nav: {
    make: "サービス内容",
    work: "実績",
    suite: "StarTech Suite",
    sites: "StarTech Sites",
    marketing: "集客",
    grants: "助成金",
    custom: "カスタム開発",
    "3d": "3D",
    all3d: "3Dをすべて見る",
    animation: "アニメーション",
    bookPreview: "プレビューを予約",
    solutions: "ソリューション",
    industries: "業種",
    contact: "お問い合わせ",
    openMenu: "メニューを開く",
    closeMenu: "メニューを閉じる",
    language: "言語",
    theme: "表示テーマ",
    themeLight: "ライト",
    themeDark: "ダーク",
    themeSystem: "端末の設定に合わせる",
    ask: "質問する",
  },

  // The tagline beside the logo in the menu and the footer.
  brand: {
    tagline: "カスタムソフトウェア、ウェブサイト、3D、映像を、あなたの働き方に合わせて。",
  },

  // Shown above a page whose content is written in English only so far.
  englishOnly: {
    note: "このページは現在、英語版のみです。",
  },

  work: {
    eyebrow: "実績",
    title: "顧客向けの二つのシステムと、一つの自社開発",
    sub: "導入前に何が起きていたか、開発中にどのような問題があったかまで、経営者の視点で記載しています。三件目は当社の自社開発で、テスト済みですが本番導入はしていません。",
    before: "導入前",
    built: "開発した内容",
    result: "成果",
    details: "詳細",
    demosLine:
      "読むより実際に動くものをご覧になりたい方へ。サンプルデータで動く{count}のデモを、ブラウザでお試しいただけます。",
    demosLink: "デモを試す",
    disclaimer:
      "守秘義務のある案件については社名を伏せています。記載の数値は各システムに基づくもので、ご相談時に詳細をご説明できます。",
    cases: [
      {
        sector: "貿易",
        market: "日本",
        title: "表計算とチャットで運営されていた車両輸出会社",
        before:
          "在庫はAirtable、入金消込は手作業のExcel、顧客とのやり取りはチャットに散在。以前の委託先が納めたCRMは現場が使えず、車両の掲載にしか使われていませんでした。",
        built:
          "業務全体の再構築です。在庫管理、権限を分けた顧客管理、プロフォーマ請求書と商業送り状の自動生成、船積指示、銀行明細の取込、二段階の入金振替。",
        metric: { figure: "2", caption: "リリース前に発見した金額に関わる不具合" },
        detail: [
          "同じ銀行明細を再取込すると入金が二重計上されていました。日本の多くの銀行が振込IDを付与しないため、重複判定キーが空のままだったのが原因です。明細行の内容から決定的に生成するキーに置き換えました。",
          "顧客画面が会社全体の売上を個々の営業担当に表示していました。テストで発見し、修正後に二名の担当者で検証済みです。",
          "管理者、マネージャー、営業、税理士、顧客の五つの権限をそれぞれ分離。",
        ],
      },
      {
        sector: "AI導入",
        market: "シンガポール",
        title: "自社の資料から答えるAIアシスタント",
        before:
          "汎用のチャットボットは中小企業の実務担当者の役に立ちません。その人の職務も、業界も、組織がすでに決めた方針も知らないからです。",
        built:
          "四つの思考モード、階層化された組織コンテキスト（業界・組織・職務・個人）、顧客自身がアップロードした資料の検索、部門をまたぐ連携を備えたアシスタントです。",
        metric: { figure: "2026", caption: "顧客に納品。案件は同年に完了しました" },
        detail: [
          "抽象化層を挟んだ複数LLMの切替。顧客の指示により、製品コードに手を入れずに既定モデルを別の提供元へ変更しました。",
          "会議の音声を文字起こしし、決定事項をタスクとして抽出します。",
          "Cloudflare Workers上でD1、KV、R2、Vectorizeを使って構築。",
        ],
      },
      {
        sector: "自社開発",
        market: "テスト済み・未導入",
        title: "テストの進め方を示すための自社開発ERP",
        before:
          "金額を計算するソフトウェアは、デモは簡単でも信頼を得るのは難しいものです。多くは抜き取りの確認しかされていません。顧客が当社のコードに頼る前に、テストの進め方を示せる大規模な自社開発が必要でした。",
        built:
          "Java 21とSpring Bootによるマルチテナントの基幹システムのバックエンド。自社開発で、テストは済んでいますが、どの顧客にも導入していません。",
        metric: { figure: "7,060", caption: "484の計算クラスにわたる自動テスト" },
        detail: [
          "テストの数値は2026年8月の実行結果で、ビルド内の484の計算クラスすべてを対象としています。",
          "115のRESTコントローラー。多通貨、マルチテナント、権限管理、監査ログ対応。",
          "複雑なシステムをどう作り、どうテストするかを示すための事例です。顧客向けに導入したシステムではなく、計算の正確性を保証するものでもありません。",
        ],
      },
    ],
  },

  showcase: {
    eyebrow: "実際に試せます",
    title: "13の開発事例。選んで、動かして確かめてください。",
    sub: "以下のカードはすべて、モックアップではなく実際に動くデモです。開くとすぐにサンプル結果が表示されます。",
    sampleBadge: "サンプル",
    tryIt: "試してみる",
    seeAll: "すべてのソリューションを見る",
    disclaimer:
      "各サンプルは架空のデータを使用しています。御社の業務で動く様子をご覧になりたい場合は、スプレッドシートを1つお送りください（無料）。",
    teasers: {
      invoiceScanner: "数秒でスキャン・項目化",
      customerChatbot: "回答の確信度",
      appointmentBooking: "自動で予約・確定",
      quotationGenerator: "GST込みの見積書を作成",
      jobPostingWriter: "職務要件を作成",
      inventoryTracker: "再発注が必要な項目",
      socialMediaManager: "同時に作成された投稿数",
      documentTranslator: "言語、ワンクリックで翻訳",
      employeeOnboarding: "オンボーディングタスクを設定",
      salesAssistant: "フォローアップメールを自動作成",
      complianceChecker: "高リスク条項を検出",
      trainingContentGenerator: "作成された研修モジュール",
      financialReportBuilder: "四半期純利益を解説",
    },
  },

  contact: {
    eyebrow: "お問い合わせ",
    title: "30分で、率直な回答を",
    sub: "現在どの業務にコストがかかっているかをお聞かせください。何を作るべきかをご提案します。",
    email: "メール",
    phone: "電話",
    reassurance:
      "契約の義務はありません。要件定義の成果物は、その後お取引がなくても御社のものです。",
    name: "お名前",
    company: "会社名",
    message: "ご相談内容",
    messagePlaceholder: "プロジェクトについてお聞かせください",
    send: "送信する",
    sending: "送信中...",
    success: "お問い合わせありがとうございます。追ってご連絡いたします。",
    error:
      "送信に失敗しました。お手数ですが再度お試しいただくか、メールでご連絡ください。",
    country: "国",
    staff: "従業員数",
    staffPick: "人数を選択",
    staffOptions: ["10名未満", "10〜50名", "51〜200名", "200名以上"],
    spreadsheet: "スプレッドシート（任意）",
    spreadsheetHint:
      "Excel、CSV、Numbers形式、10MBまで。機密情報は削除してください。数行のサンプルで十分です。",
    fileTooLarge: "ファイルが10MBを超えています。小さい抜粋をお送りください。",
  },

  // /flyer のデジタルチラシ。記載内容は会社案内デッキと同じ範囲に限る。
  flyer: {
    eyebrow: "シンガポール · 日本 · 世界各地で対応",
    headline: "スプレッドシートから、システムへ。",
    who: "従業員10〜200名で、スプレッドシートや、ベンダーが完成させなかったシステムで業務を回している会社のために。実際に業務が動くソフトウェアを作り、そのすべてを御社が所有します。",
    ctaOffer: "スプレッドシートを1枚送る",
    ctaDeck: "資料をダウンロード",
    proofEyebrow: "確かな事実を3つ",
    proof: [
      {
        lead: "日本で稼働中",
        detail:
          "中古車輸出会社の業務が、私たちの構築したシステムで動いています。在庫、CRM、インボイス、船積書類、入金管理。今日も本番環境で稼働中です。",
      },
      {
        lead: "7,060件のテスト",
        detail:
          "ERP開発における484の計算クラスを対象とした自動テスト、2026年8月の実行結果です。社内開発版で未導入です。精度を保証するものではありません。",
      },
      {
        lead: "所有権は御社に",
        detail:
          "コードは創業者自身が書きます。クラウドアカウント、データベース、リポジトリは初週から御社名義。ベンダーに業務を握られることはありません。",
      },
    ],
    demosEyebrow: "契約前に試す",
    demosTitle: "スライドではなく、動くデモ",
    demosSub: "ブラウザ上でサンプルデータを使って動かせる{count}の小さなシステム。この3つが最も汎用的です。",
    demoOpen: "デモを開く",
    demosAll: "{count}のデモをすべて見る",
    invoiceNowLink: "InvoiceNow：スプレッドシートから作る電子インボイスのサンプルを見る",
    offerEyebrow: "ご提案",
    offerTitle: "スプレッドシートを1枚お送りください。システムとして動く姿をお見せします。",
    offerBody:
      "業務の中心にあるシートを1枚お選びください。見積、在庫、案件、配送、何でも構いません。2週間以内に、御社の実データが入った動くシステムとしてご覧いただき、本格開発の費用も率直にお伝えします。",
    offerPoints: ["費用も契約の義務もありません", "月に3〜5社まで", "デモで作ったものは御社のものです"],
    formEyebrow: "ここから",
    formTitle: "シート1枚と、フォーム1つ",
    formSub: "そのシートが現在どんな役割を果たしているかをお聞かせください。2営業日以内にご返信します。",
    formReassurance:
      "ファイルは非公開で保管し、閲覧するのは1名のみ。ご要望があれば削除します。共有も販売も一切ありません。",
    formSend: "スプレッドシートを送信",
    messagePlaceholder: "このシートは業務でどう使われ、どこで困っていますか？",
    deckLine: "8枚の会社案内デッキをダウンロード。メールアドレスは不要です。",
    grantsLink: "シンガポールの助成金",
    backHome: "メインサイトへ戻る",
  },

  testimonial: {
    eyebrow: "お客様の声",
    title: "StarTechとのお仕事はいかがでしたか？",
    intro: "プロジェクトについて一言いただけると、他の企業が依頼を検討する際の大きな参考になります。",
    name: "お名前",
    role: "役職",
    company: "会社名",
    email: "メールアドレス",
    quote: "ご感想",
    quotePlaceholder: "どのような課題があり、プロジェクトはどう進み、導入後に何が変わりましたか？",
    quoteHint: "1〜3文で十分です。",
    credit: "掲載方法をお選びください",
    creditFull: "お名前・役職・会社名を掲載",
    creditAnonymous: "役職と業種のみ（お名前なし）",
    creditPrivate: "フィードバックのみ（掲載不可）",
    consent: "送信することで、StarTechが上記のクレジット表記で掲載すること、また長さの調整のために文章を短くすることに同意します。",
    send: "送信する",
    sending: "送信中…",
    thanksTitle: "ありがとうございます！",
    thanksBody: "受け取りました。お時間をいただきありがとうございました。",
    errorRequired: "この項目を入力してください。",
    errorEmail: "有効なメールアドレスを入力してください。",
    errorQuoteShort: "一文以上（20文字以上）ご記入ください。",
    errorConsent: "続けるにはチェックを入れてください。",
    error: "エラーが発生しました。もう一度お試しください。",
  },
  invoicenow: {
    eyebrow: "InvoiceNow · シンガポール",
    headline: "InvoiceNowの電子インボイスを、今お使いのシステムから送信",
    lead: "InvoiceNowはシンガポールの電子インボイス網で、IRASはすべてのGST登録事業者に段階的に義務化しています。私たちは、御社が請求書を作成しているシステムやスプレッドシートを、InvoiceNowのアクセスポイントに接続します。",
    ctaDemo: "サンプル請求書を試す",
    ctaFlyer: "スプレッドシートを1つ送る",
    whatEyebrow: "InvoiceNowとは",
    whatTitle: "InvoiceNowをわかりやすく",
    what: [
      {
        title: "PDFではなく、データファイル",
        body: "InvoiceNowの請求書は、買い手のシステムがそのまま読み取れる構造化ファイル（Peppol PINT SG、XML形式）です。誰も打ち直す必要はありません。",
      },
      {
        title: "Peppolネットワークで送信",
        body: "請求書はアクセスポイントに送られ、アクセスポイントが買い手のPeppol ID（UENから作られます）で相手を探し、買い手側のアクセスポイントに届けます。",
      },
      {
        title: "IRASにも写しが届く",
        body: "GST登録事業者の場合、アクセスポイントは請求データをIRASにも送ります。売り手、買い手、双方のアクセスポイントで4つの角、IRASが5つ目の角です。",
      },
    ],
    whoEyebrow: "対象者と開始時期",
    whoTitle: "IRASはすべてのGST登録事業者に段階的に導入中",
    whoIntro: "IRASによると、GST登録事業者は次の日付から、InvoiceNowを通じて請求データをIRASに送る必要があります。",
    phases: [
      { date: "2025年11月1日", text: "設立から6か月以内に任意でGST登録する会社。" },
      { date: "2026年4月1日", text: "この日以降に任意のGST登録を申請するすべての事業者。" },
      { date: "2028年4月1日", text: "この日以降に強制GST登録を申請する事業者と、年間課税供給額がS$200,000以下の既存GST登録事業者。" },
      { date: "2029年4月1日", text: "年間課税供給額がS$100万以下の既存GST登録事業者。" },
      { date: "2030年4月1日", text: "年間課税供給額がS$400万以下の既存GST登録事業者。" },
      { date: "2031年4月1日", text: "年間課税供給額がS$400万を超える既存GST登録事業者。" },
    ],
    whoNote: "区分は2025年分として申告された供給額に基づき、IRASが既存事業者に開始日を通知しています。御社の場合はIRASのページでご確認ください。",
    whoSource: "IRAS：GST InvoiceNow要件（ページ最終更新 2026年10月8日）",
    accountant: "私たちが行うのはソフトウェアの連携だけです。InvoiceNowが御社に適用されるか、また各明細のGSTの扱いについては、会計士またはIRASにご確認ください。",
    offerEyebrow: "私たちがすること",
    offerTitle: "御社が請求書を作成しているシステムやスプレッドシートを、InvoiceNowのアクセスポイントに接続します。",
    offerBody: "自社システム、古いERP、スプレッドシートで請求書を作っている場合、IRASが示す方法は認定アクセスポイント経由での接続です。私たちはその接続を作ります。請求データをPINT SGに対応付け、アクセスポイントのAPIで送信し、配信状況を普段お使いの画面に戻します。",
    offerPoints: [
      "請求データをPINT SGに対応付け",
      "アクセスポイントのAPIで送信",
      "配信状況とエラーを普段の画面に表示",
    ],
    offerHonest: "StarTechはアクセスポイント事業者ではなく、IMDAの認定も受けていません。実際の接続は、御社と一緒に選ぶIMDA認定のアクセスポイントを通じて行います。",
    demoEyebrow: "試してみる",
    demoTitle: "サンプル請求書をPINT SGのXMLに変換",
    demoIntro: "請求書を入力するか、CSVテンプレートをアップロードしてください。ブラウザがXMLを作成し、PINT SGのルールの一部で確認します。データはどこにも送信されません。",
    sampleBadge: "サンプルデータです。有効な税務インボイスではありません",
    csvTitle: "スプレッドシートから始める",
    csvHint: "請求明細1件につき1行で、請求書と買い手の情報を各行に繰り返します。売り手の情報は下のフォームに残ります。",
    csvDownload: "CSVテンプレートをダウンロード",
    csvUpload: "CSVファイルをアップロード",
    csvLoaded: "ファイルから{count}行を読み込みました。",
    csvSkipped: "ファイルには他に{count}件の請求書番号があります。最初の請求書だけを読み込みました。",
    csvErrorEmpty: "ファイルが空です。",
    csvErrorColumns: "ファイルに次の列がありません：{columns}",
    csvErrorRows: "ファイルにヘッダー行はありますが、請求明細がありません。",
    csvErrorRead: "ファイルを読み込めませんでした。",
    loadValid: "正しいサンプルを入力",
    loadBroken: "誤りのあるサンプルを入力",
    invoiceSection: "請求書の情報",
    sellerSection: "売り手（御社）",
    buyerSection: "買い手",
    linesSection: "請求明細",
    fields: {
      invoiceNumber: "請求書番号",
      issueDate: "発行日",
      dueDate: "支払期日",
      buyerReference: "買い手の参照番号または注文番号",
      paymentTerms: "支払条件",
      name: "登録名称",
      uen: "UEN（事業者番号）",
      gstRegNo: "GST登録番号",
      street: "住所",
      postalCode: "郵便番号",
      description: "品目",
      quantity: "数量",
      unit: "単位",
      unitPrice: "単価（S$）",
      gstCategory: "GST区分",
      lineAmount: "明細金額",
    },
    units: {
      H87: "個",
      HUR: "時間",
      DAY: "日",
      MON: "月",
    },
    categories: {
      SR: "SR · 標準税率 9%",
      ZR: "ZR · ゼロ税率",
      ES33: "ES33 · 非課税（規則33）",
      ESN33: "ESN33 · 非課税（その他）",
      OS: "OS · 課税対象外",
      NG: "NG · 売り手がGST未登録",
    },
    categoryNote: "区分コードはPINT SGのコードリストのものです。どの区分が当てはまるかは会計士にご確認ください。",
    addLine: "明細を追加",
    removeLine: "明細{n}を削除",
    lineLabel: "明細{n}",
    errorNumber: "12.50のような数値を、小数点以下4桁までで入力してください。",
    errorQuantity: "0より大きい数量を、小数点以下4桁までで入力してください。",
    errorDate: "日付はYYYY-MM-DD形式で入力してください。",
    generate: "XMLを作成して確認する",
    generating: "作成中…",
    resultEyebrow: "結果",
    totalsTitle: "合計",
    totals: {
      net: "税抜合計",
      gst: "GST額",
      payable: "支払金額",
    },
    checksTitle: "確認項目",
    checksSummary: "{total}項目中{passed}項目に合格",
    pass: "合格",
    fail: "不合格",
    demoCheck: "StarTech独自のデモ用確認。PINT SGのルールではありません",
    checksSource: "ルールIDは2026年5月25日公開のPINT SG Billing v1.4.1のスキーマトロンによるものです。これはブラウザで実行する一部の確認で、送信前にはアクセスポイントが完全な検証を行います。",
    checks: {
      specIds: "仕様IDと業務プロセスIDがPINT SGの請求用である",
      invoiceNumber: "請求書番号がある",
      issueDate: "発行日があり、すべての日付がYYYY-MM-DD形式である",
      dueOrTerms: "支払金額があるので、支払期日または支払条件がある",
      buyerReference: "買い手の参照番号または注文番号がある",
      currency: "請求通貨がSGDで、別の税通貨がない",
      sellerName: "売り手の登録名称がある",
      buyerName: "買い手の登録名称がある",
      sellerEndpoint: "売り手にPeppolアドレスがある（スキーム0195、UENから作成）",
      buyerEndpoint: "買い手にPeppolアドレスがある（スキーム0195、UENから作成）",
      sellerLegalId: "売り手のUENが法人登録番号として記載されている",
      sellerGstId: "GSTを請求しているので、売り手のGST登録番号がある",
      sellerAddress: "売り手の住所と郵便番号がある",
      buyerAddress: "買い手の住所と郵便番号がある",
      countries: "売り手と買い手の住所に国コードがある",
      uuid: "正しい形式の一意ID（UUID）がある",
      linesNamed: "明細が1行以上あり、すべての明細に品目がある",
      lineCategories: "すべての明細に有効なシンガポールのGST区分コードがある",
      lineAmounts: "各明細金額が数量 × 単価と一致する",
      netTotals: "税抜合計が明細金額の合計と一致する",
      gstAmounts: "区分ごとのGSTが課税額 × 税率と一致し、GST合計に合う",
      payable: "税込合計と支払金額が合っている",
      decimals: "小数点以下が2桁を超える金額がない",
      noGst: "GST未登録（NG）の明細が、GSTの明細と混在していない",
      noGstNumber: "NGの明細がある請求書に、売り手のGST登録番号が記載されていない",
      uenFormat: "双方のUENが正しいUENの形式である",
    },
    xmlTitle: "作成されたXML",
    download: "XMLをダウンロード",
    nextEyebrow: "この後の流れ",
    nextTitle: "このファイルが実際にどう送られるか",
    next: [
      {
        title: "御社のシステムがファイルを作る",
        body: "実際の接続では、請求書を発行するたびに御社の請求データからXMLが作られます。手入力はありません。",
      },
      {
        title: "アクセスポイントに送られる",
        body: "御社のシステムが、IMDA認定アクセスポイントのAPIを通じてファイルを送ります。アクセスポイントがPINT SGの完全な検証を行います。",
      },
      {
        title: "買い手が受け取る",
        body: "アクセスポイントはPeppolディレクトリで買い手のアクセスポイントを探し、請求書を買い手のシステムに届けます。",
      },
      {
        title: "IRASが写しを受け取る",
        body: "提出機能を有効にすると、アクセスポイントは請求データをIRASにも送ります。これが5つ目の角です。",
      },
    ],
    nextNote: "このページはどのアクセスポイントにも接続していません。実際の接続には、御社と一緒に選ぶIMDA認定のアクセスポイントを使います。",
    ctaTitle: "今、スプレッドシートで請求書を作っていますか？",
    ctaBody: "請求書を作っているスプレッドシートをお送りください。InvoiceNowにどう対応付けられるかをお見せし、接続に何が必要かを率直にお伝えします。費用も契約も不要です。",
    ctaButton: "スプレッドシートを1つ送る",
    sourcesTitle: "出典",
    sourceIras: "IRAS：GST InvoiceNow要件",
    sourcePint: "Peppol：PINT SG Billing v1.4.1 仕様",
    sourceImda: "IMDA：InvoiceNowについて",
    backHome: "メインサイトへ戻る",
  },

  singpass: {
    eyebrow: "Singpass 移行 · FAPI 2.0",
    title: "Singpass ログインは2026年12月31日までに FAPI 2.0 へ移行が必要です",
    intro:
      "Webサイトやアプリに「Singpass でログイン」ボタンがある場合、または Myinfo でフォームを自動入力している場合は、2026年末までに Singpass の新しいセキュリティ基準へ移行する必要があります。",
    source: "Singpass が公表している期限",
    ctaCheck: "連携状況の確認を依頼する",
    ctaDemo: "デモを実行する",
    changesEyebrow: "何が変わるか",
    changesTitle: "ログインの仕組みに関する5つの変更",
    changes: [
      {
        lead: "リクエストを先に送信",
        detail:
          "サーバーがログインリクエストを先に Singpass へ送り（PAR）、利用者のブラウザは短い参照値だけを運びます。アドレスバーの内容を改ざんされることはありません。",
      },
      {
        lead: "ログインごとの使い捨ての証明",
        detail:
          "ログインを開始したのが自社サーバーであることを証明するため（PKCE）、途中で盗まれたログインコードは他人には使えません。",
      },
      {
        lead: "トークンを自社の鍵に紐付け",
        detail:
          "コードとトークンは、サーバーが保持する鍵と一緒でなければ使えません（DPoP）。漏えいしたトークンは再利用できません。",
      },
      {
        lead: "本人情報は暗号化",
        detail:
          "すべての ID トークンが自社の鍵で暗号化され、NRIC は新しい項目に移りました。旧形式を読むコードは動かなくなります。",
      },
      {
        lead: "リダイレクトとエラーの厳格化",
        detail:
          "独自スキームのアプリリンクは使えなくなり、Login アプリはログインごとに目的を示す必要があります。また Singpass はエラーを自社サイトに返すようになったため、その処理が必要です。",
      },
    ],
    migrationLink: "Singpass による Login / Myinfo（v5）アプリの移行ガイド",
    whoEyebrow: "影響を受ける対象",
    whoTitle: "Singpass でログインや情報入力を行うすべてのサイトとアプリ",
    who: [
      "「Singpass でログイン」があるWebサイト、ポータル、モバイルアプリ",
      "Myinfo から個人情報を自動入力するフォーム",
      "2026年2月より前に構築した連携。それ以降に登録されたアプリは最初から FAPI 2.0 が必須でした",
      "Myinfo v3・v4 の連携。Singpass は2026年9月末までに Myinfo v5 へ移行するよう求めていました",
    ],
    corppass: "Corppass のログインには別の、より遅い期限があります：2027年3月31日。",
    corppassLink: "Corppass のスケジュール",
    riskEyebrow: "移行しなかった場合",
    riskTitle: "旧方式のログインが動かなくなる前提で計画を",
    riskBody:
      "Singpass は2026年12月31日までにすべての連携を FAPI 2.0 にすることを求めており、旧方式のドキュメントは2026年7月14日に公開を終了しました。旧方式のままの連携は、期限後に Singpass ログインや Myinfo の自動入力が失敗すると考えるべきです。利用者がサインインできず、フォームも完了できなくなります。",
    demoEyebrow: "動作するリファレンスデモ",
    demoTitle: "FAPI 2.0 の全フローをブラウザで実行",
    demoIntro:
      "このデモ用に構築したモックの Singpass サーバーに対して、実際のプロトコル手順を実行します。鍵はブラウザ内でその都度生成され、人物はサンプルで、Singpass には何も送信しません。すべてのリクエストとレスポンスを、トークンを短縮した形で表示します。",
    demoNotice:
      "モックサーバーです。Singpass ではなく、Singpass や GovTech とも接続していません。同じクライアントコードは Singpass 自身のステージング環境でも動作します。下のボタンでお試しください。",
    appType: "アプリの種類",
    appLogin: "Singpass ログイン",
    appMyinfo: "Myinfo（v5）",
    run: "フローを実行する",
    runAgain: "もう一度実行する",
    running: "フローを実行中…",
    allPassed:
      "すべての手順に合格しました。以下の情報は、このブラウザの鍵に紐付いたコードとトークンを通じて、暗号化・署名された状態で届きました。",
    failed: "手順の一つが失敗しました。そのリクエストとレスポンスを以下に表示しています。",
    cancelled:
      "ログインがキャンセルされました。Singpass はエラーを自社サイトに返し、サイトは Singpass のエラー文ではなく独自のメッセージを表示します。",
    details: "リクエストとレスポンス",
    status: {
      pending: "未実行",
      running: "実行中",
      waiting: "操作待ち",
      done: "合格",
      error: "失敗",
    },
    steps: {
      register: {
        title: "アプリを登録する",
        body: "ブラウザが署名用と暗号化用の鍵を生成し、公開鍵の部分をモックサーバーに登録します。Singpass Developer Portal で行う作業に相当します。",
      },
      discovery: {
        title: "サーバーの設定を読み込む",
        body: "エンドポイントとアルゴリズムは、固定のアドレスではなく OpenID 設定から取得します。",
      },
      session: {
        title: "このログイン用の秘密値を作る",
        body: "新しい state、nonce、PKCE の verifier（S256）、DPoP 鍵を、このログイン1回だけのために作り、使い終わったら破棄します。",
      },
      par: {
        title: "リクエストを先に送る（PAR）",
        body: "ログインリクエストを、署名付きのクライアントアサーション（private_key_jwt）と DPoP 証明とともに先にサーバーへ送ります。サーバーは有効期限の短い request_uri を返します。",
      },
      authorize: {
        title: "利用者を Singpass へ送る",
        body: "アドレスに含まれるのは client_id と request_uri だけです。実際のサービスでは、利用者はここで Singpass アプリでログインを承認します。",
      },
      redirect: {
        title: "戻ってきたリダイレクトを処理する",
        body: "コードを信頼する前に state と iss を確認します。",
      },
      token: {
        title: "コードをトークンに交換する",
        body: "コード、PKCE の verifier、新しいクライアントアサーション、新しい DPoP 証明を送ります。トークンは DPoP 鍵に紐付いた状態で返ってきます。",
      },
      idToken: {
        title: "ID トークンを復号して検証する",
        body: "自社の暗号化鍵で復号し、サーバーが公開する鍵（JWKS）で署名を確認したうえで、iss、aud、exp、nonce を確認します。",
      },
      userinfo: {
        title: "Myinfo のデータを取得する",
        body: "Authorization: DPoP に、アクセストークンに紐付いた証明（ath）を添えます。応答も暗号化・署名されており、person_info の中に入っています。",
      },
      replay: {
        title: "盗まれたコードを試す",
        body: "コードと PKCE の verifier を盗み見た第三者が、別の端末から自分の鍵で使おうとします。サーバーは拒否しなければなりません。",
        refused: "想定どおり拒否されました。コードは、それを要求した鍵でしか使えません。",
        accepted: "サーバーが盗まれたコードを受け入れました。これは不具合です。",
      },
    },
    loginTitle: "モックの Singpass ログイン",
    loginBody:
      "実際の Singpass では、利用者はここで Singpass アプリで QR コードを読み取ります。このデモでは、サンプルの人物に代わってあなたが選びます。",
    loginRequested: "要求されたデータ",
    loginPurpose: "目的",
    approve: "サンプルの人物としてログイン",
    cancel: "ログインをキャンセル",
    sample: "サンプルの人物（実在しません）",
    resultTitle: "サイトが受け取る情報",
    errorGeneric: "問題が発生しました。少し時間をおいて、もう一度フローを実行してください。",
    offerEyebrow: "ご提供内容",
    offerTitle: "Singpass 連携を確認し、移行します",
    offerSteps: [
      {
        lead: "確認",
        detail:
          "現在の Singpass または Myinfo のコードを読み、何を変える必要があり、どれくらいの期間がかかるかを書面でお伝えします。",
      },
      {
        lead: "移行",
        detail:
          "PAR、PKCE、DPoP、暗号化された ID トークンをお客様のコードに組み込み、お客様の組織のアプリで Singpass ステージング環境に対してテストします。",
      },
      {
        lead: "本番切り替え",
        detail:
          "期限までに本番環境を切り替えます。Singpass では旧方式と新方式を並行して動かせるため、段階的に移行できます。",
      },
    ],
    honesty:
      "率直に申し上げます。このデモは、モックサーバーに対する当社のリファレンス実装です。当社はまだお客様の Singpass 移行を完了した実績がなく、Singpass や GovTech のパートナーでもありません。Singpass のアプリはお客様の組織に登録されたままです。",
    otherWork: "ほかに開発しているものを見る",
    formEyebrow: "Singpass チェック",
    formTitle: "Singpass ログインの確認をご依頼ください",
    formSub: "Singpass ログインがあるウェブサイトまたはアプリを教えてください。FAPI 2.0 への変更がどう影響するか、2営業日以内にご回答します。",
    formPlaceholder: "Singpass ログインがあるサイトやアプリ、開発した会社、Myinfo や Corppass の利用の有無を教えてください。",
    formSend: "Singpass チェックを依頼する",
    flyerLine: "Singpass は2026年12月31日までに FAPI 2.0 への移行が必要です。新しいログインフローの動作デモをご覧ください。",
    stagingTitle: "Singpass のステージング環境で試す",
    stagingBody: "このボタンは、同じクライアントを StarTech のステージング用アプリとして Singpass 自身のステージング環境に対して実行します。ログインできるのは Singpass ステージングのテスト用アカウントだけで、実際の Singpass アカウントは使えません。",
    stagingButton: "Singpass でログイン（ステージング）",
    stagingResult: "Singpass ステージングが返した ID トークン（復号・検証済み）",
    stagingCancelled: "ステージングでのログインはキャンセルされました。",
    stagingFailed: "ステージングでのログインが完了しませんでした。時間をおいて再度お試しください。",
  },

  charities: {
    eyebrow: "慈善団体向けの助成金",
    title: "助成金で、慈善団体の新しいシステム費用の最大80%をまかなえます",
    intro: "シンガポールの慈善団体と社会福祉団体は、予約システム、ケース記録システム、職員向けAIアシスタントの費用の大部分を助成金でまかなえます。StarTechがシステムを構築し、申請に必要な形式の確定見積もりを無料でお出しします。",
    ctaQuote: "見積もりを依頼する",
    ctaWhich: "対象となる助成金を見る",
    grantsEyebrow: "対象となる助成金",
    grantsTitle: "団体の種類によって、助成金は2つ",
    grants: [
      {
        who: "社会福祉団体",
        name: "NCSS 変革・持続性スキーム（Green Lane）",
        points: [
          "費用の最大80%を、最長3年間。",
          "予約、イベント管理、ケース管理、AI業務効率化ツール：それぞれ費用の最大80%を、制度の上限の範囲で助成。",
          "見積もりは当社の1通で足ります（NCSS所定の書式）。承認済みベンダーの一覧はありません。",
          "活動歴2年以上で、有効なOHFSS評価がある団体が対象です。",
          "今回の申請受付は2027年1月31日に締め切られ、2027年4月1日に再開されます。",
        ],
        source: "NCSSサイトの制度ページ",
      },
      {
        who: "その他の登録慈善団体とIPC",
        name: "慈善団体能力基金（Charities Capability Fund）",
        points: [
          "初年度80%、2年目と3年目は50%（基金の上限の範囲内）。",
          "予約、ボランティア、寄付者、ケース管理の各システムと、AI業務効率化ツール。見積もりは当社の1通で足ります。",
          "新しいウェブサイト：基金の規模要件を満たす団体は80%（基金の上限の範囲内）。",
          "申請の締め切りは2027年1月31日です。",
        ],
        source: "charities.gov.sgの基金ページ",
      },
    ],
    examplesEyebrow: "助成金でまかなえる割合",
    examplesTitle: "3つの例",
    examples: [
      {
        name: "オンライン予約と出席管理",
        grant: "社会福祉団体：Green Lane",
        detail: "参加者はオンラインで申し込み、リマインダーを受け取り、QRコードでチェックインします。誰が来たかは、何も転記せずに分かります。",
      },
      {
        name: "職員向けAIアシスタント",
        grant: "社会福祉団体：Green Lane",
        detail: "団体のテンプレートをもとに手紙、報告書、返信の下書きを作成し、職員が確認します。団体のファイルをもとに職員の質問にも答え、答えの出どころを示します。職員30人まで使えます。",
      },
      {
        name: "予約またはボランティア登録",
        grant: "慈善団体：Charities Capability Fund",
        detail: "参加者はオンラインで申し込み、リマインダーを受け取ります。出席者の一覧はダウンロードできます。",
      },
    ],
    shareLabel: "助成金の上限",
    examplesNote: "StarTechはGST登録事業者ではないため、GSTは加算されません。価格にはホスティングとサポートが含まれます。最終的な助成額はNCSSが決めます。請求書はそれぞれ7日以内にお支払いください。",
    stepsEyebrow: "進め方",
    stepsTitle: "最初のご連絡から、チームが使うシステムまで",
    steps: [
      {
        lead: "いちばん時間がかかる作業を教えてください",
        detail: "印刷している用紙、打ち直している表計算、電話で追いかけている名簿など。",
      },
      {
        lead: "確定見積もりを受け取る",
        detail: "申請に必要な形式で、費用を年ごとに示します。無料です。",
      },
      {
        lead: "団体が申請する",
        detail: "作業は助成金の承認後に始めます。それまでお支払いは一切ありません。",
      },
      {
        lead: "チームで使い始める",
        detail: "設定、記録の移行、職員向けの実践セッション。",
      },
    ],
    rulesEyebrow: "知っておきたいこと",
    rulesTitle: "申請前に知っておきたい4つのルール",
    rules: [
      "作業開始の2か月以上前に申請してください。Charities Capability Fundは、2027年1月中旬までに申請を。",
      "Charities Capability Fundでは、予約、イベント、ボランティア、ケース管理、AIのツールは、当社の見積もり1通で申請できます。見積もりが3通必要なのは、一定額を超える一部の項目（リモートワーク、Singpassログイン、Singpass myInfo）だけです。",
      "Green Laneでは、ボランティア管理と寄付者管理のシステムは、既存システムの改善としてのみ対象になります。",
      "承認前に作業を始めたり支払ったりすると、助成金を受けられなくなるおそれがあります。",
    ],
    honesty: "StarTechはNCSSが指定したベンダーではなく、Green Laneに指定ベンダーはありません。申請前に、NCSSまたはcharities.gov.sgで最新のルールをご確認ください。",
    formEyebrow: "見積もりを依頼する",
    formTitle: "助成金申請用の見積もりを依頼する",
    formSub: "いまチームが手作業でしていることを教えてください。2営業日以内に、作れるものと対象となる助成金をお返事します。",
    formPlaceholder: "チームで最も時間がかかっている作業は何ですか。団体は社会福祉団体（NCSS会員）ですか、それともその他の慈善団体ですか。",
    formSend: "見積もりを依頼する",
  },

  stickyCta: {
    line: "20分の通話で、御社のような組織向けに予定している画面をご説明します。",
    action: "プレビューを予約",
  },

  footer: {
    rights: "StarTech Innovation Pte. Ltd.",
  },

  // The "Get our updates" sign-up: the footer and /updates (src/components/UpdatesSignup.tsx).
  // consent must match SIGNUP_CONSENT in worker/subscribe.ts word for word.
  updates: {
    eyebrow: "お知らせ",
    title: "最新情報をお届けします",
    intro: "StarTech Innovation より、四半期に一度程度、簡単なメールをお送りします。配信はいつでも停止いただけます。",
    containsTitle: "お知らせの内容",
    contains: [
      "最近開発したシステムと、導入先の企業で何が変わったか。",
      "サンプルデータでお試しいただける新しいデモ。",
      "企業のソフトウェアと AI 活用に役立つ実践的なヒント。",
    ],
    confirmNote: "ご登録の前にメールでの確認をお願いしているため、ご本人の知らないうちに登録されることはありません。",
    email: "メールアドレス",
    consent: "StarTech Innovation からの四半期に一度程度のお知らせの受け取りを希望します。配信はいつでも停止できます。",
    send: "登録する",
    sending: "送信中…",
    thanksTitle: "受信トレイをご確認ください",
    thanksBody: "このアドレスがまだ登録されていない場合は、確認用のリンクをメールでお送りしました。",
    errorEmail: "有効なメールアドレスをご入力ください。",
    errorConsent: "登録するには、チェックボックスにチェックを入れてください。",
    error: "問題が発生しました。もう一度お試しください。",
    footerLead: "四半期に一度程度、開発事例、新しいデモ、実践的なヒントをお届けします。",
    more: "お知らせの内容を見る",
  },

  demos: {
    signIn: {
      title: "{title}をカスタマイズ",
      subtitle: "Googleでサインインすると、あなた自身のデータでカスタム結果を生成できます。",
      notConfigured: "サインインはまだ設定されていません。しばらくしてから再度お試しください。",
      signedInAs: "サインイン中:",
      backToSample: "← サンプルに戻る",
    },
  },
};
