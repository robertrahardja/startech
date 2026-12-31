import type { Messages } from "./en";

/**
 * Korean.
 *
 * Written in 합쇼체 (합니다/습니다) — the register a Korean company uses when
 * addressing a prospective client. Slightly more direct than the Japanese,
 * which suits Korean business writing.
 *
 * NEEDS A NATIVE REVIEW before this locale is linked publicly.
 */
export const ko: Messages = {
  nav: {
    make: "제작 분야",
    work: "사례",
    suite: "StarTech Suite",
    sites: "StarTech Sites",
    marketing: "마케팅",
    grants: "보조금",
    custom: "맞춤 개발",
    "3d": "3D",
    all3d: "3D 모두 보기",
    animation: "애니메이션",
    bookPreview: "미리보기 예약",
    solutions: "솔루션",
    industries: "산업",
    contact: "문의",
    openMenu: "메뉴 열기",
    closeMenu: "메뉴 닫기",
    language: "언어",
    theme: "화면 테마",
    themeLight: "라이트",
    themeDark: "다크",
    themeSystem: "기기 설정에 맞춤",
    ask: "문의하기",
  },

  // The tagline beside the logo in the menu and the footer.
  brand: {
    tagline: "맞춤 소프트웨어, 웹사이트, 3D, 영상을 일하는 방식에 맞춰 만듭니다.",
  },

  // Shown above a page whose content is written in English only so far.
  englishOnly: {
    note: "이 페이지는 현재 영어로만 제공됩니다.",
  },

  work: {
    eyebrow: "주요 사례",
    title: "고객 시스템 두 건, 그리고 자체 개발 한 건",
    sub: "사업주가 설명하듯 적었습니다. 도입 전에 회사가 실제로 어떻게 일했는지, 개발 과정에서 무엇이 잘못됐는지까지 담았습니다. 세 번째는 자체 개발로, 테스트는 마쳤지만 배포하지 않았습니다.",
    before: "도입 전",
    built: "구축한 내용",
    result: "성과",
    details: "상세 내용",
    demosLine:
      "읽기보다 직접 작동하는 모습을 보고 싶으신가요? 샘플 데이터로 작동하는 데모 {count}개를 브라우저에서 바로 실행해 볼 수 있습니다.",
    demosLink: "데모 실행해 보기",
    disclaimer:
      "비밀 유지 계약이 적용되는 프로젝트는 고객사명을 밝히지 않습니다. 기재된 수치는 각 시스템에 근거하며, 상담 시 자세히 설명해 드릴 수 있습니다.",
    cases: [
      {
        sector: "무역",
        market: "일본",
        title: "스프레드시트와 메신저로 운영되던 차량 수출 회사",
        before:
          "재고는 Airtable에, 입금 대사는 수작업 엑셀에, 고객 대화는 메신저에 흩어져 있었습니다. 이전 업체가 납품한 CRM은 현장에서 쓰지 못해 차량 게시용으로만 쓰이고 있었습니다.",
        built:
          "업무 전반의 재구축입니다. 재고 관리, 권한을 나눈 고객 관리, 견적 송장과 상업 송장 자동 생성, 선적 지시, 은행 명세 가져오기, 2단계 입금 처리.",
        metric: { figure: "2", caption: "출시 전에 잡아낸 금액 관련 결함" },
        detail: [
          "같은 은행 명세를 다시 가져오면 입금이 두 번 잡혔습니다. 일본 은행 대부분이 이체 ID를 주지 않아 중복 판별 키가 비어 있던 것이 원인입니다. 명세 행의 내용으로 결정적으로 생성하는 키로 교체했습니다.",
          "고객 화면이 회사 전체 매출을 개별 영업 담당자에게 노출하고 있었습니다. 테스트에서 발견해 수정한 뒤 담당자 두 명으로 검증했습니다.",
          "관리자, 매니저, 영업, 세무사, 고객까지 다섯 권한을 각각 분리했습니다.",
        ],
      },
      {
        sector: "AI 도입",
        market: "싱가포르",
        title: "회사 자체 문서에서 답하는 AI 어시스턴트",
        before:
          "범용 챗봇은 중소기업 실무자에게 쓸모가 없습니다. 그 사람의 직무도, 업계도, 조직이 이미 정한 방침도 모르기 때문입니다.",
        built:
          "네 가지 사고 모드, 계층화된 조직 맥락(업계·조직·직무·개인), 고객이 직접 올린 문서 검색, 부서 간 연계를 갖춘 어시스턴트입니다.",
        metric: { figure: "2026", caption: "고객에게 납품했으며, 프로젝트는 그해에 종료됐습니다" },
        detail: [
          "추상화 계층을 둔 다중 LLM 전환. 고객 지시에 따라 제품 코드를 건드리지 않고 기본 모델을 다른 제공사로 바꿨습니다.",
          "회의 음성을 텍스트로 옮기고 결정 사항을 업무로 추출합니다.",
          "Cloudflare Workers 위에 D1, KV, R2, Vectorize로 구축했습니다.",
        ],
      },
      {
        sector: "자체 개발",
        market: "테스트 완료, 미배포",
        title: "테스트 방식을 보여 주기 위해 자체 개발한 ERP",
        before:
          "돈을 계산하는 소프트웨어는 시연하기는 쉬워도 신뢰를 얻기는 어렵습니다. 대부분은 표본 점검에 그치거나 그마저도 없습니다. 고객이 저희 코드에 의지하기 전에, 저희의 테스트 방식을 입증할 대규모 자체 개발이 필요했습니다.",
        built:
          "Java 21과 Spring Boot 기반의 멀티테넌트 ERP 백엔드입니다. 자체 개발로, 테스트는 마쳤지만 어떤 고객에게도 배포하지 않았습니다.",
        metric: { figure: "7,060", caption: "484개 계산 클래스에 걸친 자동화 테스트" },
        detail: [
          "테스트 수치는 2026년 8월 실행 결과이며, 빌드 내 484개 계산 클래스 전체를 포함합니다.",
          "115개의 REST 컨트롤러. 다통화, 멀티테넌트, 권한 관리, 감사 로그.",
          "복잡한 시스템을 어떻게 만들고 테스트하는지 보여 주는 사례입니다. 고객에게 배포한 시스템이 아니며, 계산 정확성을 주장하지 않습니다.",
        ],
      },
    ],
  },

  showcase: {
    eyebrow: "직접 사용해 보세요",
    title: "13가지 구축 사례. 하나를 골라 직접 실행해 보세요.",
    sub: "아래 카드는 모두 목업이 아니라 실제로 작동하는 데모입니다. 열어보면 바로 샘플 결과가 나타납니다.",
    sampleBadge: "샘플",
    tryIt: "체험하기",
    seeAll: "모든 솔루션 보기",
    disclaimer:
      "각 샘플은 가상의 데이터를 사용합니다. 귀사의 업무로 작동하는 모습을 보고 싶다면 스프레드시트 하나를 보내 주세요(무료).",
    teasers: {
      invoiceScanner: "몇 초 만에 스캔 및 항목화",
      customerChatbot: "답변 신뢰도",
      appointmentBooking: "자동으로 예약 및 확정",
      quotationGenerator: "GST 포함 견적서 작성",
      jobPostingWriter: "작성된 직무 요건",
      inventoryTracker: "재주문이 필요한 항목",
      socialMediaManager: "한 번에 작성된 게시물 수",
      documentTranslator: "언어, 클릭 한 번으로 번역",
      employeeOnboarding: "예약된 온보딩 작업",
      salesAssistant: "자동 구성된 후속 이메일",
      complianceChecker: "발견된 고위험 조항",
      trainingContentGenerator: "제작된 교육 모듈",
      financialReportBuilder: "분기 순이익 분석",
    },
  },

  contact: {
    eyebrow: "문의",
    title: "30분, 그리고 솔직한 답변",
    sub: "현재 어떤 업무에 비용이 들고 있는지 알려주십시오. 무엇을 만들 가치가 있는지 말씀드리겠습니다.",
    email: "이메일",
    phone: "전화",
    reassurance:
      "계약 의무는 없습니다. 요건 정의 결과물은 이후 거래 여부와 관계없이 귀사의 것입니다.",
    name: "성함",
    company: "회사명",
    message: "문의 내용",
    messagePlaceholder: "프로젝트에 대해 알려주십시오",
    send: "보내기",
    sending: "전송 중...",
    success: "문의해 주셔서 감사합니다. 곧 연락드리겠습니다.",
    error:
      "전송에 실패했습니다. 다시 시도하시거나 이메일로 연락해 주십시오.",
    country: "국가",
    staff: "직원 수",
    staffPick: "인원 선택",
    staffOptions: ["10명 미만", "10~50명", "51~200명", "200명 이상"],
    spreadsheet: "스프레드시트 (선택)",
    spreadsheetHint:
      "Excel, CSV 또는 Numbers, 최대 10MB. 기밀 정보는 삭제해 주십시오. 몇 행의 샘플이면 충분합니다.",
    fileTooLarge: "파일이 10MB를 초과합니다. 더 작은 발췌본을 보내 주십시오.",
  },

  // /flyer 디지털 전단. 내용은 회사 소개 자료의 범위를 넘지 않습니다.
  flyer: {
    eyebrow: "싱가포르 · 일본 · 전 세계 대응",
    headline: "스프레드시트에서 시스템으로.",
    who: "스프레드시트로, 또는 공급업체가 끝내지 못한 시스템으로 운영되는 10~200명 규모의 회사를 위해. 실제로 업무가 돌아가는 소프트웨어를 만들고, 그 전부를 귀사가 소유합니다.",
    ctaOffer: "스프레드시트 한 장 보내기",
    ctaDeck: "소개 자료 다운로드",
    proofEyebrow: "사실 세 가지",
    proof: [
      {
        lead: "일본에서 가동 중",
        detail:
          "중고차 수출 회사가 저희가 만든 시스템으로 운영됩니다. 재고, CRM, 인보이스, 선적 서류, 입금 관리. 오늘도 고객사의 실제 운영 환경에서 돌아갑니다.",
      },
      {
        lead: "7,060건의 테스트",
        detail:
          "ERP 개발의 484개 계산 클래스를 대상으로 한 자동 테스트, 2026년 8월 실행 결과입니다. 내부 개발 버전으로 아직 배포 전이며, 정확성을 보증하지 않습니다.",
      },
      {
        lead: "소유권은 귀사에",
        detail:
          "코드는 창업자가 직접 작성합니다. 클라우드 계정, 데이터베이스, 저장소는 첫 주부터 귀사 명의입니다. 어떤 공급업체도 귀사의 사업을 붙잡을 수 없습니다.",
      },
    ],
    demosEyebrow: "계약 전에 직접 써 보기",
    demosTitle: "슬라이드가 아니라 작동하는 데모",
    demosSub: "브라우저에서 샘플 데이터로 실행해 볼 수 있는 {count}개의 작은 시스템. 이 세 가지가 가장 범용적입니다.",
    demoOpen: "데모 열기",
    demosAll: "{count}개 데모 모두 보기",
    invoiceNowLink: "InvoiceNow: 스프레드시트로 만든 전자 인보이스 샘플 보기",
    offerEyebrow: "제안",
    offerTitle: "스프레드시트 한 장을 보내 주시면 시스템으로 작동하는 모습을 보여 드립니다.",
    offerBody:
      "사업의 중심이 되는 시트 한 장을 고르십시오. 견적, 재고, 작업, 배송, 무엇이든 좋습니다. 2주 안에 귀사의 데이터가 들어간 작동하는 시스템으로 확인하시고, 전체 구축 비용도 솔직하게 말씀드립니다.",
    offerPoints: ["비용도 계약 의무도 없습니다", "한 달에 3~5개 회사", "데모에서 만든 것은 귀사의 것입니다"],
    formEyebrow: "여기서 시작",
    formTitle: "시트 한 장, 양식 하나",
    formSub: "그 시트가 지금 어떤 일을 하는지 알려 주십시오. 영업일 2일 안에 답변드립니다.",
    formReassurance:
      "파일은 비공개로 보관되며 한 사람만 열람합니다. 요청하시면 삭제합니다. 공유도 판매도 하지 않습니다.",
    formSend: "스프레드시트 보내기",
    messagePlaceholder: "이 시트는 업무에서 어떤 역할을 하며, 어디서 문제가 생깁니까?",
    deckLine: "8장짜리 회사 소개 자료 다운로드. 이메일 입력 없음.",
    grantsLink: "싱가포르 보조금",
    backHome: "메인 사이트로 돌아가기",
  },

  testimonial: {
    eyebrow: "고객 후기",
    title: "StarTech와의 작업은 어떠셨나요?",
    intro: "프로젝트에 대한 한두 문장은 다른 기업이 저희와 일할지 결정하는 데 큰 도움이 됩니다.",
    name: "성함",
    role: "직책",
    company: "회사명",
    email: "이메일",
    quote: "후기",
    quotePlaceholder: "어떤 문제가 있었고, 프로젝트는 어떻게 진행되었으며, 이후 무엇이 달라졌나요?",
    quoteHint: "한두 문장이면 충분합니다.",
    credit: "어떻게 표기할까요?",
    creditFull: "성함, 직책, 회사명",
    creditAnonymous: "직책과 업종만 (성함 제외)",
    creditPrivate: "피드백만, 게시하지 마세요",
    consent: "제출하면 StarTech가 위에서 선택한 표기 방식으로 게시하고, 길이에 맞게 내용을 줄일 수 있는 것에 동의합니다.",
    send: "후기 보내기",
    sending: "보내는 중…",
    thanksTitle: "감사합니다!",
    thanksBody: "잘 받았습니다. 시간 내 주셔서 감사합니다.",
    errorRequired: "이 항목을 입력해 주세요.",
    errorEmail: "올바른 이메일 주소를 입력해 주세요.",
    errorQuoteShort: "한 문장 이상(20자 이상) 작성해 주세요.",
    errorConsent: "계속하려면 이 상자를 선택해 주세요.",
    error: "문제가 발생했습니다. 다시 시도해 주세요.",
  },
  invoicenow: {
    eyebrow: "InvoiceNow · 싱가포르",
    headline: "지금 쓰는 시스템에서 바로 보내는 InvoiceNow 전자 인보이스",
    lead: "InvoiceNow는 싱가포르의 전자 인보이스 네트워크이며, IRAS는 모든 GST 등록 사업자에게 단계적으로 도입하고 있습니다. 저희는 귀사가 청구서를 발행하는 시스템이나 스프레드시트를 InvoiceNow 액세스 포인트에 연결합니다.",
    ctaDemo: "샘플 청구서 체험하기",
    ctaFlyer: "스프레드시트 하나 보내기",
    whatEyebrow: "InvoiceNow란",
    whatTitle: "쉽게 풀어 쓴 InvoiceNow",
    what: [
      {
        title: "PDF가 아닌 데이터 파일",
        body: "InvoiceNow 청구서는 구매자의 시스템이 바로 읽는 구조화된 파일(Peppol PINT SG, XML 형식)입니다. 아무도 다시 입력하지 않습니다.",
      },
      {
        title: "Peppol 네트워크로 전송",
        body: "청구서는 액세스 포인트로 가고, 액세스 포인트는 구매자의 Peppol ID(UEN으로 만들어짐)로 상대를 찾아 구매자 측 액세스 포인트에 전달합니다.",
      },
      {
        title: "IRAS에도 사본이 전달",
        body: "GST 등록 사업자의 경우 액세스 포인트가 청구 데이터를 IRAS에도 보냅니다. 판매자, 구매자, 양측 액세스 포인트가 네 모서리이고 IRAS가 다섯 번째입니다.",
      },
    ],
    whoEyebrow: "대상과 시기",
    whoTitle: "IRAS는 모든 GST 등록 사업자에게 단계적으로 도입 중",
    whoIntro: "IRAS에 따르면 GST 등록 사업자는 다음 날짜부터 InvoiceNow를 통해 청구 데이터를 IRAS에 보내야 합니다.",
    phases: [
      { date: "2025년 11월 1일", text: "설립 후 6개월 이내에 자발적으로 GST에 등록하는 회사." },
      { date: "2026년 4월 1일", text: "이 날짜부터 자발적 GST 등록을 신청하는 모든 사업자." },
      { date: "2028년 4월 1일", text: "이 날짜부터 의무 GST 등록을 신청하는 사업자, 그리고 연간 공급액 S$200,000 이하의 기존 GST 등록 사업자." },
      { date: "2029년 4월 1일", text: "연간 공급액 S$100만 이하의 기존 GST 등록 사업자." },
      { date: "2030년 4월 1일", text: "연간 공급액 S$400만 이하의 기존 GST 등록 사업자." },
      { date: "2031년 4월 1일", text: "연간 공급액 S$400만 초과의 기존 GST 등록 사업자." },
    ],
    whoNote: "구간은 2025년분으로 신고된 공급액을 기준으로 하며, IRAS가 기존 사업자에게 시작일을 통지하고 있습니다. 귀사의 경우는 IRAS 페이지에서 확인하세요.",
    whoSource: "IRAS: GST InvoiceNow 요건 (페이지 최종 업데이트 2026년 10월 8일)",
    accountant: "저희는 소프트웨어 연동만 합니다. InvoiceNow가 귀사에 적용되는지, 각 청구 항목의 GST 처리는 회계사나 IRAS에 확인하세요.",
    offerEyebrow: "저희가 하는 일",
    offerTitle: "귀사가 청구서를 발행하는 시스템이나 스프레드시트를 InvoiceNow 액세스 포인트에 연결합니다.",
    offerBody: "자체 시스템, 오래된 ERP, 스프레드시트로 청구서를 발행한다면 IRAS가 안내하는 방법은 인증된 액세스 포인트를 통한 연결입니다. 저희가 그 연결을 만듭니다. 청구 데이터를 PINT SG에 맞게 매핑하고, 액세스 포인트의 API로 전송하며, 전달 상태를 평소 쓰는 화면으로 가져옵니다.",
    offerPoints: [
      "청구 데이터를 PINT SG에 매핑",
      "액세스 포인트의 API로 전송",
      "전달 상태와 오류를 평소 화면에 표시",
    ],
    offerHonest: "StarTech는 액세스 포인트 사업자가 아니며 IMDA 인증을 받지 않았습니다. 실제 연결은 귀사와 함께 고르는 IMDA 인증 액세스 포인트를 통해 이루어집니다.",
    demoEyebrow: "체험하기",
    demoTitle: "샘플 청구서를 PINT SG XML로 변환",
    demoIntro: "청구서를 입력하거나 CSV 템플릿을 업로드하세요. 브라우저가 XML을 만들고 PINT SG 규칙 일부로 확인합니다. 어디에도 전송되지 않습니다.",
    sampleBadge: "샘플 데이터이며 유효한 세금 계산서가 아닙니다",
    csvTitle: "스프레드시트로 시작하기",
    csvHint: "청구 항목 하나당 한 행이며, 청구서와 구매자 정보를 각 행에 반복합니다. 판매자 정보는 아래 양식에 그대로 남습니다.",
    csvDownload: "CSV 템플릿 다운로드",
    csvUpload: "CSV 파일 업로드",
    csvLoaded: "파일에서 {count}개 행을 불러왔습니다.",
    csvSkipped: "파일에 청구서 번호가 {count}개 더 있습니다. 첫 번째 청구서만 불러왔습니다.",
    csvErrorEmpty: "파일이 비어 있습니다.",
    csvErrorColumns: "파일에 다음 열이 없습니다: {columns}",
    csvErrorRows: "파일에 머리글 행은 있지만 청구 항목이 없습니다.",
    csvErrorRead: "파일을 읽을 수 없습니다.",
    loadValid: "올바른 샘플로 채우기",
    loadBroken: "오류가 있는 샘플로 채우기",
    invoiceSection: "청구서 정보",
    sellerSection: "판매자 (귀사)",
    buyerSection: "구매자",
    linesSection: "청구 항목",
    fields: {
      invoiceNumber: "청구서 번호",
      issueDate: "발행일",
      dueDate: "지급 기한",
      buyerReference: "구매자 참조 번호 또는 발주 번호",
      paymentTerms: "지급 조건",
      name: "등록 상호",
      uen: "UEN (사업자 고유 번호)",
      gstRegNo: "GST 등록 번호",
      street: "주소",
      postalCode: "우편번호",
      description: "품목",
      quantity: "수량",
      unit: "단위",
      unitPrice: "단가 (S$)",
      gstCategory: "GST 구분",
      lineAmount: "항목 금액",
    },
    units: {
      H87: "개",
      HUR: "시간",
      DAY: "일",
      MON: "월",
    },
    categories: {
      SR: "SR · 표준 세율 9%",
      ZR: "ZR · 영세율",
      ES33: "ES33 · 면세 (규정 33)",
      ESN33: "ESN33 · 면세 (기타)",
      OS: "OS · 과세 대상 외",
      NG: "NG · 판매자 GST 미등록",
    },
    categoryNote: "구분 코드는 PINT SG 코드 목록에서 가져왔습니다. 어떤 구분이 적용되는지는 회계사에게 확인하세요.",
    addLine: "항목 추가",
    removeLine: "{n}번 항목 삭제",
    lineLabel: "{n}번 항목",
    errorNumber: "12.50 같은 숫자를 소수점 4자리까지 입력하세요.",
    errorQuantity: "0보다 큰 수량을 소수점 4자리까지 입력하세요.",
    errorDate: "날짜는 YYYY-MM-DD 형식으로 입력하세요.",
    generate: "XML 생성 및 확인 실행",
    generating: "생성 중…",
    resultEyebrow: "결과",
    totalsTitle: "합계",
    totals: {
      net: "GST 제외 합계",
      gst: "GST 금액",
      payable: "지급 금액",
    },
    checksTitle: "확인 항목",
    checksSummary: "{total}개 중 {passed}개 통과",
    pass: "통과",
    fail: "실패",
    demoCheck: "StarTech 데모용 확인이며 PINT SG 규칙이 아닙니다",
    checksSource: "규칙 ID는 2026년 5월 25일 공개된 PINT SG Billing v1.4.1 스키마트론에서 가져왔습니다. 브라우저에서 실행하는 일부 확인이며, 전송 전에는 액세스 포인트가 전체 검증을 수행합니다.",
    checks: {
      specIds: "사양 ID와 업무 프로세스 ID가 PINT SG 청구용이다",
      invoiceNumber: "청구서 번호가 있다",
      issueDate: "발행일이 있고 모든 날짜가 YYYY-MM-DD 형식이다",
      dueOrTerms: "지급할 금액이 있으므로 지급 기한이나 지급 조건이 있다",
      buyerReference: "구매자 참조 번호나 발주 번호가 있다",
      currency: "청구 통화가 SGD이며 별도 세금 통화가 없다",
      sellerName: "판매자의 등록 상호가 있다",
      buyerName: "구매자의 등록 상호가 있다",
      sellerEndpoint: "판매자에게 Peppol 주소가 있다 (스킴 0195, UEN 기반)",
      buyerEndpoint: "구매자에게 Peppol 주소가 있다 (스킴 0195, UEN 기반)",
      sellerLegalId: "판매자의 UEN이 법인 등록 번호로 기재되어 있다",
      sellerGstId: "GST를 부과하므로 판매자의 GST 등록 번호가 있다",
      sellerAddress: "판매자의 주소와 우편번호가 있다",
      buyerAddress: "구매자의 주소와 우편번호가 있다",
      countries: "판매자와 구매자 주소에 국가 코드가 있다",
      uuid: "올바른 형식의 고유 ID(UUID)가 있다",
      linesNamed: "항목이 하나 이상 있고 모든 항목에 품목이 있다",
      lineCategories: "모든 항목에 유효한 싱가포르 GST 구분 코드가 있다",
      lineAmounts: "각 항목 금액이 수량 × 단가와 같다",
      netTotals: "GST 제외 합계가 항목 금액의 합과 같다",
      gstAmounts: "구분별 GST가 과세 금액 × 세율과 같고 GST 합계와 맞는다",
      payable: "GST 포함 합계와 지급 금액이 맞는다",
      decimals: "소수점 2자리를 넘는 금액이 없다",
      noGst: "GST 미등록(NG) 항목이 GST 항목과 섞여 있지 않다",
      noGstNumber: "NG 항목이 있는 청구서에 판매자 GST 번호가 없다",
      uenFormat: "두 UEN 모두 올바른 UEN 형식이다",
    },
    xmlTitle: "생성된 XML",
    download: "XML 다운로드",
    nextEyebrow: "다음 단계",
    nextTitle: "이 파일이 실제로 전송되는 방식",
    next: [
      {
        title: "귀사 시스템이 파일을 만듭니다",
        body: "실제 연결에서는 청구서를 발행할 때마다 귀사의 청구 데이터로 XML이 만들어집니다. 직접 입력하지 않습니다.",
      },
      {
        title: "액세스 포인트로 전송됩니다",
        body: "귀사 시스템이 IMDA 인증 액세스 포인트의 API로 파일을 보냅니다. 액세스 포인트가 PINT SG 전체 검증을 수행합니다.",
      },
      {
        title: "구매자가 받습니다",
        body: "액세스 포인트가 Peppol 디렉터리에서 구매자의 액세스 포인트를 찾아 구매자 시스템으로 청구서를 전달합니다.",
      },
      {
        title: "IRAS가 사본을 받습니다",
        body: "제출 기능을 켜면 액세스 포인트가 청구 데이터를 IRAS에도 보냅니다. 이것이 다섯 번째 모서리입니다.",
      },
    ],
    nextNote: "이 페이지는 어떤 액세스 포인트에도 연결하지 않습니다. 실제 연결에는 귀사와 함께 고르는 IMDA 인증 액세스 포인트를 사용합니다.",
    ctaTitle: "지금 스프레드시트로 청구서를 발행하고 계신가요?",
    ctaBody: "청구서를 발행하는 스프레드시트를 보내 주세요. InvoiceNow에 어떻게 매핑되는지 보여 드리고, 연결에 무엇이 필요한지 솔직하게 알려 드립니다. 비용도 약정도 없습니다.",
    ctaButton: "스프레드시트 하나 보내기",
    sourcesTitle: "출처",
    sourceIras: "IRAS: GST InvoiceNow 요건",
    sourcePint: "Peppol: PINT SG Billing v1.4.1 사양",
    sourceImda: "IMDA: InvoiceNow 안내",
    backHome: "메인 사이트로 돌아가기",
  },

  singpass: {
    eyebrow: "Singpass 전환 · FAPI 2.0",
    title: "Singpass 로그인은 2026년 12월 31일까지 FAPI 2.0으로 전환해야 합니다",
    intro:
      "웹사이트나 앱에 “Singpass로 로그인” 버튼이 있거나 Myinfo로 양식을 자동 입력한다면, 2026년 말 전에 Singpass의 새 보안 표준으로 전환해야 합니다.",
    source: "Singpass가 공지한 마감일",
    ctaCheck: "연동 점검 요청하기",
    ctaDemo: "데모 실행하기",
    changesEyebrow: "무엇이 바뀌나",
    changesTitle: "로그인 방식의 다섯 가지 변화",
    changes: [
      {
        lead: "요청을 먼저 보냅니다",
        detail:
          "서버가 로그인 요청을 먼저 Singpass에 보내고(PAR), 사용자의 브라우저는 짧은 참조값만 전달합니다. 주소창의 내용은 바꿀 수 없습니다.",
      },
      {
        lead: "로그인마다 일회용 증명",
        detail:
          "서버가 로그인을 시작한 주체임을 증명하므로(PKCE), 중간에 가로챈 로그인 코드는 다른 사람에게 쓸모가 없습니다.",
      },
      {
        lead: "토큰을 우리 키에 묶습니다",
        detail:
          "코드와 토큰은 서버가 보관한 키와 함께여야만 작동합니다(DPoP). 유출된 토큰은 재사용할 수 없습니다.",
      },
      {
        lead: "신원 정보는 암호화됩니다",
        detail:
          "모든 ID 토큰이 우리 키로 암호화되고, NRIC는 새 필드로 옮겨졌습니다. 기존 형식을 읽는 코드는 작동을 멈춥니다.",
      },
      {
        lead: "더 엄격한 리디렉션과 오류 처리",
        detail:
          "사용자 정의 앱 링크는 더 이상 허용되지 않고, Login 앱은 로그인마다 목적을 밝혀야 하며, Singpass가 이제 오류를 사이트로 돌려보내므로 이를 처리해야 합니다.",
      },
    ],
    migrationLink: "Login 및 Myinfo(v5) 앱을 위한 Singpass 전환 가이드",
    whoEyebrow: "영향을 받는 대상",
    whoTitle: "Singpass로 로그인하거나 정보를 입력하는 모든 사이트와 앱",
    who: [
      "“Singpass로 로그인”이 있는 웹사이트, 포털, 모바일 앱",
      "Myinfo에서 개인 정보를 자동 입력하는 양식",
      "2026년 2월 이전에 구축한 연동. 그 이후 등록된 앱은 처음부터 FAPI 2.0을 써야 했습니다",
      "Myinfo v3·v4 연동. Singpass는 2026년 9월 말까지 Myinfo v5로 옮기도록 요청했습니다",
    ],
    corppass: "Corppass 로그인은 별도의, 더 늦은 마감일이 있습니다: 2027년 3월 31일.",
    corppassLink: "Corppass 일정",
    riskEyebrow: "전환하지 않으면",
    riskTitle: "기존 로그인이 멈출 것에 대비하세요",
    riskBody:
      "Singpass는 2026년 12월 31일까지 모든 연동이 FAPI 2.0을 따르도록 요구하며, 기존 방식의 문서는 2026년 7월 14일에 내렸습니다. 기존 방식에 머문 연동은 마감 후 Singpass 로그인이나 Myinfo 자동 입력이 실패할 것으로 봐야 합니다. 사용자는 로그인하지 못하고, 양식도 완료하지 못하게 됩니다.",
    demoEyebrow: "작동하는 참조 데모",
    demoTitle: "FAPI 2.0 전체 흐름을 브라우저에서 실행",
    demoIntro:
      "이 데모를 위해 만든 모의 Singpass 서버를 상대로 실제 프로토콜 단계를 실행합니다. 키는 브라우저에서 매번 새로 만들어지고, 인물은 샘플이며, Singpass로는 아무것도 보내지 않습니다. 모든 요청과 응답을 토큰을 줄인 형태로 보여 줍니다.",
    demoNotice:
      "모의 서버입니다. Singpass가 아니며 Singpass나 GovTech와 연결되어 있지 않습니다. 같은 클라이언트 코드는 Singpass의 실제 스테이징 환경에서도 작동합니다. 아래 버튼으로 직접 확인해 보세요.",
    appType: "앱 유형",
    appLogin: "Singpass 로그인",
    appMyinfo: "Myinfo (v5) 앱",
    run: "흐름 실행하기",
    runAgain: "다시 실행하기",
    running: "흐름을 실행하는 중…",
    allPassed:
      "모든 단계를 통과했습니다. 아래 정보는 이 브라우저의 키에 묶인 코드와 토큰을 거쳐, 암호화되고 서명된 상태로 도착했습니다.",
    failed: "한 단계가 실패했습니다. 해당 요청과 응답이 아래에 있습니다.",
    cancelled:
      "로그인이 취소되었습니다. Singpass는 오류를 사이트로 돌려보내고, 사이트는 Singpass의 오류 문구가 아닌 자체 메시지를 보여 줍니다.",
    details: "요청과 응답",
    status: {
      pending: "시작 전",
      running: "실행 중",
      waiting: "입력 대기",
      done: "통과",
      error: "실패",
    },
    steps: {
      register: {
        title: "앱 등록하기",
        body: "브라우저가 서명 키와 암호화 키를 만들고, 공개 부분을 모의 서버에 등록합니다. Singpass Developer Portal에서 하는 작업에 해당합니다.",
      },
      discovery: {
        title: "서버 구성 읽기",
        body: "엔드포인트와 알고리즘은 고정 주소가 아니라 OpenID 구성에서 가져옵니다.",
      },
      session: {
        title: "이번 로그인의 비밀값 만들기",
        body: "새 state, nonce, PKCE verifier(S256), DPoP 키를 이번 로그인 한 번만을 위해 만들고, 끝나면 버립니다.",
      },
      par: {
        title: "요청을 먼저 보내기 (PAR)",
        body: "서명된 클라이언트 어서션(private_key_jwt)과 DPoP 증명을 붙여 로그인 요청을 먼저 서버로 보냅니다. 서버는 수명이 짧은 request_uri로 답합니다.",
      },
      authorize: {
        title: "사용자를 Singpass로 보내기",
        body: "주소에는 client_id와 request_uri만 담깁니다. 실제 서비스라면 사용자는 여기서 Singpass 앱으로 로그인을 승인합니다.",
      },
      redirect: {
        title: "돌아오는 리디렉션 처리하기",
        body: "코드를 믿기 전에 state와 iss를 확인합니다.",
      },
      token: {
        title: "코드를 토큰으로 교환하기",
        body: "코드, PKCE verifier, 새 클라이언트 어서션, 새 DPoP 증명을 보냅니다. 토큰은 DPoP 키에 묶인 상태로 돌아옵니다.",
      },
      idToken: {
        title: "ID 토큰 복호화와 검증",
        body: "우리 암호화 키로 복호화하고, 서버가 공개한 키(JWKS)로 서명을 확인한 뒤 iss, aud, exp, nonce를 확인합니다.",
      },
      userinfo: {
        title: "Myinfo 데이터 가져오기",
        body: "Authorization: DPoP에 액세스 토큰에 묶인 증명(ath)을 함께 보냅니다. 응답도 암호화·서명되어 있고 person_info 안에 담겨 있습니다.",
      },
      replay: {
        title: "훔친 코드로 시도하기",
        body: "코드와 PKCE verifier를 몰래 복사한 사람이 다른 기기에서 자기 키로 사용해 봅니다. 서버는 거부해야 합니다.",
        refused: "예상대로 거부되었습니다. 코드는 그것을 요청한 키로만 쓸 수 있습니다.",
        accepted: "서버가 훔친 코드를 받아들였습니다. 이것은 버그입니다.",
      },
    },
    loginTitle: "모의 Singpass 로그인",
    loginBody:
      "실제 Singpass에서는 사용자가 지금 Singpass 앱으로 QR 코드를 스캔합니다. 여기서는 샘플 인물을 대신해 직접 선택합니다.",
    loginRequested: "요청된 데이터",
    loginPurpose: "목적",
    approve: "샘플 인물로 로그인",
    cancel: "로그인 취소",
    sample: "샘플 인물, 실존하지 않음",
    resultTitle: "사이트가 받는 정보",
    errorGeneric: "문제가 발생했습니다. 잠시 후 흐름을 다시 실행해 주세요.",
    offerEyebrow: "제공 서비스",
    offerTitle: "Singpass 연동을 점검하고 전환해 드립니다",
    offerSteps: [
      {
        lead: "점검",
        detail:
          "현재의 Singpass 또는 Myinfo 코드를 읽고, 무엇을 바꿔야 하는지와 얼마나 걸리는지를 문서로 알려 드립니다.",
      },
      {
        lead: "전환",
        detail:
          "PAR, PKCE, DPoP, 암호화된 ID 토큰을 고객의 코드에 구현하고, 고객 조직의 앱으로 Singpass 스테이징 환경에서 테스트합니다.",
      },
      {
        lead: "운영 전환",
        detail:
          "마감 전에 운영 환경을 전환합니다. Singpass는 기존 방식과 새 방식을 나란히 운영할 수 있게 하므로 단계적으로 바꿀 수 있습니다.",
      },
    ],
    honesty:
      "분명히 말씀드립니다. 이 데모는 모의 서버를 상대로 한 저희의 참조 구현입니다. 저희는 아직 고객의 Singpass 전환을 완료한 적이 없으며, Singpass나 GovTech의 파트너도 아닙니다. Singpass 앱은 계속 고객 조직 명의로 등록되어 있습니다.",
    otherWork: "그 밖에 만드는 것 보기",
    formEyebrow: "Singpass 점검",
    formTitle: "Singpass 로그인 점검을 요청하세요",
    formSub: "Singpass 로그인이 있는 웹사이트나 앱을 알려 주세요. FAPI 2.0 변경이 어떤 영향을 주는지 영업일 기준 2일 이내에 답변드립니다.",
    formPlaceholder: "Singpass 로그인이 있는 사이트나 앱, 개발한 곳, Myinfo나 Corppass 사용 여부를 알려 주세요.",
    formSend: "Singpass 점검 요청하기",
    flyerLine: "Singpass는 2026년 12월 31일까지 FAPI 2.0으로 전환해야 합니다. 새 로그인 흐름의 작동 데모를 확인하세요.",
    stagingTitle: "Singpass 스테이징 환경에서 시험하기",
    stagingBody: "이 버튼은 같은 클라이언트를 StarTech의 스테이징 앱으로 Singpass 자체 스테이징 서비스에 연결해 실행합니다. Singpass 스테이징 테스트 계정만 로그인할 수 있으며, 실제 Singpass 계정은 사용할 수 없습니다.",
    stagingButton: "Singpass로 로그인 (스테이징)",
    stagingResult: "Singpass 스테이징이 반환한 ID 토큰 (복호화 및 검증 완료)",
    stagingCancelled: "스테이징 로그인이 취소되었습니다.",
    stagingFailed: "스테이징 로그인이 완료되지 않았습니다. 나중에 다시 시도해 주세요.",
  },

  charities: {
    eyebrow: "자선단체를 위한 보조금",
    title: "보조금으로 자선단체 새 시스템 비용의 최대 80%를 지원받을 수 있습니다",
    intro: "싱가포르의 자선단체와 사회복지기관은 예약 시스템, 사례 기록 시스템, 직원용 AI 비서 비용의 대부분을 보조금으로 충당할 수 있습니다. StarTech가 시스템을 만들고, 신청서에 필요한 형식의 확정 견적을 무료로 드립니다.",
    ctaQuote: "견적 요청하기",
    ctaWhich: "맞는 보조금 보기",
    grantsEyebrow: "맞는 보조금",
    grantsTitle: "기관 유형에 따라 두 가지 보조금",
    grants: [
      {
        who: "사회복지기관",
        name: "NCSS 전환·지속가능성 제도 (Green Lane)",
        points: [
          "비용의 최대 80%, 최대 3년.",
          "예약, 행사 관리, 사례 관리, AI 업무 생산성 도구: 각각 비용의 최대 80%, 제도 한도 내 지원.",
          "저희 견적서 1부면 충분하며, NCSS 양식을 씁니다. 승인된 공급업체 목록은 없습니다.",
          "운영 2년 이상이고 유효한 OHFSS 평가를 받은 기관이 대상입니다.",
          "이번 차수 신청은 2027년 1월 31일에 마감되며, 2027년 4월 1일에 다시 열립니다.",
        ],
        source: "NCSS 사이트의 제도 안내",
      },
      {
        who: "그 밖의 등록 자선단체와 IPC",
        name: "자선단체 역량 기금 (Charities Capability Fund)",
        points: [
          "첫해 80%, 2년 차와 3년 차 50%, 기금 한도 내.",
          "예약, 자원봉사자, 후원자, 사례 관리 시스템과 AI 업무 생산성 도구. 저희 견적서 1부면 충분합니다.",
          "새 웹사이트: 기금의 규모 기준 이하 단체는 80%, 기금 한도 내.",
          "신청 마감은 2027년 1월 31일입니다.",
        ],
        source: "charities.gov.sg의 기금 안내",
      },
    ],
    examplesEyebrow: "보조금 지원 비율",
    examplesTitle: "세 가지 예",
    examples: [
      {
        name: "온라인 예약과 출석 관리",
        grant: "사회복지기관: Green Lane",
        detail: "참가자가 온라인으로 신청하고, 알림을 받고, QR 코드로 체크인합니다. 누가 왔는지 다시 입력하지 않고도 바로 볼 수 있습니다.",
      },
      {
        name: "직원용 AI 비서",
        grant: "사회복지기관: Green Lane",
        detail: "기관의 서식을 바탕으로 편지, 보고서, 답장의 초안을 쓰고 직원이 검토합니다. 기관의 자료를 바탕으로 직원 질문에도 답하며, 답의 출처를 함께 보여 줍니다. 직원 30명까지 쓸 수 있습니다.",
      },
      {
        name: "예약 또는 자원봉사자 등록",
        grant: "자선단체: Charities Capability Fund",
        detail: "참가자가 온라인으로 신청하고 알림을 받으며, 참석자 명단을 내려받을 수 있습니다.",
      },
    ],
    shareLabel: "보조금 최대 지원",
    examplesNote: "StarTech는 GST 등록 사업자가 아니므로 GST가 추가되지 않습니다. 가격에는 호스팅과 지원이 포함됩니다. 최종 보조금 액수는 NCSS가 정합니다. 청구서는 각각 7일 이내에 지급해 주셔야 합니다.",
    stepsEyebrow: "진행 방식",
    stepsTitle: "첫 연락부터 팀이 쓰는 시스템까지",
    steps: [
      {
        lead: "가장 시간이 많이 드는 일을 알려 주세요",
        detail: "출력하는 양식, 다시 입력하는 스프레드시트, 전화로 확인하는 명단 같은 것들입니다.",
      },
      {
        lead: "확정 견적 받기",
        detail: "신청서에 필요한 형식으로, 비용을 연도별로 나눠 드립니다. 무료입니다.",
      },
      {
        lead: "기관이 신청합니다",
        detail: "작업은 보조금이 승인된 뒤에 시작합니다. 그 전에는 아무것도 지불하지 않습니다.",
      },
      {
        lead: "팀이 사용을 시작합니다",
        detail: "설정, 기록 이전, 직원을 위한 실습 세션.",
      },
    ],
    rulesEyebrow: "알아 둘 점",
    rulesTitle: "신청 전에 알아야 할 네 가지 규칙",
    rules: [
      "작업 시작 최소 2개월 전에 신청하세요. Charities Capability Fund는 2027년 1월 중순까지 신청서를 보내세요.",
      "Charities Capability Fund에서 예약, 행사, 자원봉사자, 사례 관리, AI 도구는 저희 견적서 1부만 있으면 됩니다. 견적서 3부가 필요한 것은 일정 금액을 넘는 몇몇 항목(원격 근무, Singpass 로그인, Singpass myInfo)뿐입니다.",
      "Green Lane에서 자원봉사자·후원자 관리 시스템은 이미 쓰는 시스템을 개선할 때만 해당됩니다.",
      "승인 전에 작업을 시작하거나 비용을 내면 보조금을 받지 못할 수 있습니다.",
    ],
    honesty: "StarTech는 NCSS가 지정한 공급업체가 아니며, Green Lane에는 지정 공급업체가 없습니다. 신청 전에 NCSS 또는 charities.gov.sg에서 최신 규칙을 확인하세요.",
    formEyebrow: "견적 요청하기",
    formTitle: "보조금 신청용 견적 요청하기",
    formSub: "지금 팀이 손으로 하는 일을 알려 주세요. 영업일 기준 2일 안에 만들 수 있는 것과 맞는 보조금을 알려 드립니다.",
    formPlaceholder: "팀에서 가장 시간이 많이 드는 일은 무엇인가요? 기관이 사회복지기관(NCSS 회원)인가요, 아니면 다른 자선단체인가요?",
    formSend: "견적 요청하기",
  },

  stickyCta: {
    line: "20분 통화로 귀사와 같은 유형의 조직을 위해 예정된 화면을 안내해 드립니다.",
    action: "미리보기 예약",
  },

  footer: {
    rights: "StarTech Innovation Pte. Ltd.",
  },

  // The "Get our updates" sign-up: the footer and /updates (src/components/UpdatesSignup.tsx).
  // consent must match SIGNUP_CONSENT in worker/subscribe.ts word for word.
  updates: {
    eyebrow: "소식",
    title: "StarTech 소식 받기",
    intro: "StarTech Innovation이 분기에 한 번 정도 짧은 이메일을 보내 드립니다. 언제든지 수신을 거부할 수 있습니다.",
    containsTitle: "소식에 담기는 내용",
    contains: [
      "최근에 만든 시스템과, 그 시스템을 쓰는 회사에서 달라진 점.",
      "샘플 데이터로 직접 써 볼 수 있는 새 데모.",
      "기업의 소프트웨어와 AI 활용에 관한 실용적인 팁.",
    ],
    confirmNote: "먼저 이메일로 확인을 받으므로, 본인도 모르게 신청되는 일은 없습니다.",
    email: "이메일 주소",
    consent: "StarTech Innovation의 소식을 분기에 한 번 정도 받겠습니다. 언제든지 수신을 거부할 수 있습니다.",
    send: "신청하기",
    sending: "보내는 중…",
    thanksTitle: "받은편지함을 확인해 주십시오",
    thanksBody: "아직 등록되지 않은 주소라면, 확인 링크가 담긴 이메일을 보내 드렸습니다.",
    errorEmail: "올바른 이메일 주소를 입력해 주십시오.",
    errorConsent: "신청하려면 확인란에 체크해 주십시오.",
    error: "문제가 발생했습니다. 다시 시도해 주십시오.",
    footerLead: "분기에 한 번 정도, 만든 시스템과 새 데모, 실용적인 팁을 보내 드립니다.",
    more: "소식에 담기는 내용 보기",
  },

  demos: {
    signIn: {
      title: "{title} 맞춤 설정",
      subtitle: "Google로 로그인하면 나만의 데이터로 맞춤 결과를 생성할 수 있습니다.",
      notConfigured: "로그인 기능이 아직 준비되지 않았습니다 — 곧 다시 확인해 주세요.",
      signedInAs: "로그인 계정:",
      backToSample: "← 샘플로 돌아가기",
    },
  },
};
