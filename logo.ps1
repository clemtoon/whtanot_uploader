# Icône 180x180 : écran de console rétro (voyant rouge, écran crème), « WHAT » violet + « UPLOAD » multicolore en police pixel 5x7
Add-Type -AssemblyName System.Drawing
$b = New-Object Drawing.Bitmap 180, 180
$g = [Drawing.Graphics]::FromImage($b)
$g.SmoothingMode = 'None'
function Brosse($hex) { New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml($hex)) }
function Bloc($hex, $x, $y, $w, $h) { $g.FillRectangle((Brosse $hex), $x, $y, $w, $h) }
# Rectangle à coin bas-droit arrondi, comme la coque d'une Game Boy
function Coque($hex, $x, $y, $w, $h, $r) {
  $p = New-Object Drawing.Drawing2D.GraphicsPath
  $p.AddLine($x, $y, $x + $w, $y); $p.AddLine($x + $w, $y, $x + $w, $y + $h - $r)
  $p.AddArc($x + $w - 2 * $r, $y + $h - 2 * $r, 2 * $r, 2 * $r, 0, 90); $p.AddLine($x + $w - $r, $y + $h, $x, $y + $h); $p.CloseFigure()
  $g.FillPath((Brosse $hex), $p)
}
$glyphes = @{
  W = '10001','10001','10001','10101','10101','11011','10001'
  H = '10001','10001','10001','11111','10001','10001','10001'
  A = '01110','10001','10001','11111','10001','10001','10001'
  T = '11111','00100','00100','00100','00100','00100','00100'
  U = '10001','10001','10001','10001','10001','10001','01110'
  P = '11110','10001','10001','11110','10000','10000','10000'
  L = '10000','10000','10000','10000','10000','10000','11111'
  O = '01110','10001','10001','10001','10001','10001','01110'
  D = '11110','10001','10001','10001','10001','10001','11110'
}
function Lettre($c, $x, $y, $px, $hex) {
  $l = $glyphes[[string]$c]
  for ($r = 0; $r -lt 7; $r++) { for ($k = 0; $k -lt 5; $k++) { if ($l[$r][$k] -eq '1') { Bloc $hex ($x + $k * $px) ($y + $r * $px) $px $px } } }
}
function Mot($mot, $x, $y, $px, $couleurs, $ombre, $d) {
  for ($i = 0; $i -lt $mot.Length; $i++) {
    $lx = $x + $i * 6 * $px
    Lettre $mot[$i] ($lx + $d) ($y + $d) $px $ombre
    Lettre $mot[$i] $lx $y $px $couleurs[$i % $couleurs.Count]
  }
}

# Fond violet pointillé
Bloc '#4a2480' 0 0 180 180
for ($y = 3; $y -lt 180; $y += 6) { for ($x = 3; $x -lt 180; $x += 6) { Bloc '#5a3394' $x $y 1 1 } }
# Console : ombre, contour, coque
Coque '#1c1530' 20 32 148 124 18
Coque '#1c1530' 14 26 148 124 18
Coque '#2c2c40' 17 29 142 118 15
# Voyant d'alimentation
Bloc '#6e1a3a' 25 36 9 9
Bloc '#e0245e' 27 38 5 5
# Écran crème avec bord sombre
Bloc '#1c1530' 24 50 128 92
Bloc '#f5f1dc' 27 53 122 86
# Texte
Mot 'WHAT' 30 63 5 @('#4a2480') '#c9b6f2' 2
Mot 'UPLOAD' 35 108 3 @('#e0245e', '#b07cff', '#4fbf5a', '#f5c518', '#3b82f6', '#e0245e') '#1c1530' 2

$b.Save("$PSScriptRoot\apple-touch-icon.png", [Drawing.Imaging.ImageFormat]::Png)
