# Icône 180x180, même dessin que le SVG de template.html
Add-Type -AssemblyName System.Drawing
$b = New-Object Drawing.Bitmap 180, 180
$g = [Drawing.Graphics]::FromImage($b)
$g.SmoothingMode = 'AntiAlias'
$g.Clear([Drawing.ColorTranslator]::FromHtml('#ffcc33'))
$g.TranslateTransform(90, 90); $g.RotateTransform(-8); $g.TranslateTransform(-90, -90)
$p = New-Object Drawing.Drawing2D.GraphicsPath
$p.AddArc(46, 28, 28, 28, 180, 90); $p.AddArc(106, 28, 28, 28, 270, 90)
$p.AddArc(106, 124, 28, 28, 0, 90); $p.AddArc(46, 124, 28, 28, 90, 90); $p.CloseFigure()
$g.FillPath((New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml('#111218'))), $p)
$pts = [Drawing.Point[]]@('90,54','122,90','103,90','103,126','77,126','77,90','58,90' | ForEach-Object { $x, $y = $_ -split ','; New-Object Drawing.Point $x, $y })
$g.FillPolygon((New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml('#ffcc33'))), $pts)
$b.Save("$PSScriptRoot\apple-touch-icon.png", [Drawing.Imaging.ImageFormat]::Png)
