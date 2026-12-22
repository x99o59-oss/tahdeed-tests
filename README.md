

<!DOCTYPE html>

<html lang="ar" dir="rtl">

<head>

<meta charset="UTF-8">

<meta name="viewport" content="width=device-width, initial-scale=1">

<title>تحديد للاختبارات</title>

<style>

*{box-sizing:border-box}

body{margin:0;font-family:Tahoma,Arial;background:#f4f6fa;color:#17233b}

header{background:#101c35;color:white;padding:20px 6%;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px}

.logo{font-size:25px;font-weight:bold;color:#d5ae62}

button{border:0;padding:12px 18px;border-radius:9px;background:#d5ae62;color:#101c35;font-weight:bold;cursor:pointer;margin:3px}

.secondary{background:#263957;color:white}

.danger{background:#b83232;color:white}

main{max-width:1100px;margin:35px auto;padding:15px}

.hero{background:linear-gradient(120deg,#101c35,#30496d);color:white;padding:45px;border-radius:22px}

.hero h1{font-size:38px;line-height:1.5}

.hero p{line-height:2;color:#ddd}

h2{margin-top:35px}

.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:15px}

.subjects{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;margin-top:22px}

.subject{background:white;border:1px solid #e4e8ef;border-radius:16px;padding:25px 10px;text-align:center;cursor:pointer;transition:transform .2s}

.subject{
  transition:all .3s ease;
  animation: subjectShow .7s ease both;
}

.subject:nth-child(1){animation-delay:.1s}
.subject:nth-child(2){animation-delay:.2s}
.subject:nth-child(3){animation-delay:.3s}
.subject:nth-child(4){animation-delay:.4s}
.subject:nth-child(5){animation-delay:.5s}

@keyframes subjectShow{
  from{
    opacity:0;
    transform:translateY(25px);
  }
  to{
    opacity:1;
