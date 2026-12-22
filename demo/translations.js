// Every text shown in the demo forms. To fix one, edit it here and remove its key from "check".
// "check" lists the texts that a native speaker has not confirmed yet.
const translations = {
  ar: {
    lang: "ar", language: "العربية",
    title: "نموذج الطلب",
    help: "للمساعدة، اتصل على الرقم +1 202 555 0143 أو راسلنا على help@example.com. تكلفة توصيل Express هي $12.50.",
    name: "الاسم الكامل", phone: "رقم الهاتف", price: "السعر", date: "التاريخ", next: "متابعة",
    sampleName: "سارة أحمد", samplePrice: "١٢٬٣٤٥٫٦٧",
    check: ["help"],
  },
  he: {
    lang: "he", language: "עברית",
    title: "טופס הזמנה",
    help: "לעזרה, התקשרו למספר +1 202 555 0143 או כתבו אל help@example.com. משלוח Express עולה $12.50.",
    name: "שם מלא", phone: "מספר טלפון", price: "מחיר", date: "תאריך", next: "המשך",
    sampleName: "נועה לוי", samplePrice: "12,345.67",
    check: ["help"],
  },
  ur: {
    lang: "ur", language: "اردو",
    title: "آرڈر فارم",
    help: "مدد کے لیے +1 202 555 0143 پر کال کریں یا help@example.com پر ای میل کریں۔ Express ڈیلیوری کی قیمت $12.50 ہے۔",
    name: "پورا نام", phone: "فون نمبر", price: "قیمت", date: "تاریخ", next: "جاری رکھیں",
    sampleName: "عائشہ خان", samplePrice: "۱۲٬۳۴۵٫۶۷",
    check: ["title", "help"],
  },
  fa: {
    lang: "fa", language: "فارسی",
    title: "فرم سفارش",
    help: "برای راهنمایی با شماره +1 202 555 0143 تماس بگیرید یا به help@example.com ایمیل بزنید. هزینه ارسال Express برابر با $12.50 است.",
    name: "نام و نام خانوادگی", phone: "شماره تلفن", price: "قیمت", date: "تاریخ", next: "ادامه",
    sampleName: "سارا رضایی", samplePrice: "۱۲٬۳۴۵٫۶۷",
    check: ["help"],
  },
  prs: {
    lang: "fa-AF", language: "دری",
    title: "فورم فرمایش",
    help: "برای کمک با شماره +1 202 555 0143 به تماس شوید یا به help@example.com ایمیل بفرستید. مصرف ارسال Express $12.50 است.",
    name: "نام مکمل", phone: "شماره تلیفون", price: "قیمت", date: "تاریخ", next: "ادامه",
    sampleName: "فرشته احمدی", samplePrice: "۱۲٬۳۴۵٫۶۷",
    check: ["title", "help", "name"],
  },
  ps: {
    lang: "ps", language: "پښتو",
    title: "د فرمایش فورمه",
    help: "د مرستې لپاره +1 202 555 0143 شمېرې ته زنګ ووهئ یا help@example.com ته برېښنالیک ولېږئ. د Express لېږد لګښت $12.50 دی.",
    name: "بشپړ نوم", phone: "د ټلیفون شمېره", price: "بیه", date: "نېټه", next: "دوام ورکړئ",
    sampleName: "ګلالۍ وردګ", samplePrice: "۱۲٬۳۴۵٫۶۷",
    check: ["title", "help", "phone", "next"],
  },
};
