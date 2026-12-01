export default function LimitationsSection() {
  return (
    <section
      className="limitations-section"
      id="limitations"
      aria-labelledby="limitations-title"
    >
      <div className="limitations-heading">
        <span className="eyebrow">پیش از مشاهده خروجی</span>
        <h2 id="limitations-title">محدودیت‌ها و ملاحظات پژوهشی</h2>
        <p>
          این محصول برای نمایش یک مدل پژوهشی ساخته شده است؛ نه برای تصمیم‌گیری
          درباره سلامت یک فرد.
        </p>
      </div>
      <ul className="limitations-list">
        <li>
          <span aria-hidden="true">۱</span>
          <p>
            این نرم‌افزار آموزشی و پژوهشی است و ابزار تشخیص پزشکی محسوب نمی‌شود.
          </p>
        </li>
        <li>
          <span aria-hidden="true">۲</span>
          <p>
            خروجی، احتمال محاسبه‌شده توسط مدل برای کلاس هدف است؛ نه ریسک پزشکی
            تأییدشده برای یک فرد.
          </p>
        </li>
        <li>
          <span aria-hidden="true">۳</span>
          <p>
            شاخص‌های پژوهشی موجود محدودیت در تفکیک کلاس‌ها را نشان می‌دهند و
            تعمیم‌پذیری مدل به جمعیت‌ها یا محیط‌های دیگر تضمین نشده است.
          </p>
        </li>
        <li>
          <span aria-hidden="true">۴</span>
          <p>
            اعتبارسنجی بالینی بیرونی برای استفاده فردی یا بالینی اثبات نشده است.
          </p>
        </li>
        <li>
          <span aria-hidden="true">۵</span>
          <p>
            از این نتیجه برای انتخاب درمان، تشخیص یا تصمیم بالینی استفاده نکنید.
          </p>
        </li>
      </ul>
    </section>
  );
}
