# Découpe le rond du logo (carré source) en PNG 256 px à fond transparent
Add-Type -AssemblyName System.Drawing
$src = [Drawing.Image]::FromFile("$PSScriptRoot\logo-source.jpg")
$n = 256
$b = New-Object Drawing.Bitmap $n, $n, ([Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [Drawing.Graphics]::FromImage($b)
$g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'
$p = New-Object Drawing.Drawing2D.GraphicsPath
$p.AddEllipse(1, 1, $n - 2, $n - 2)
$g.SetClip($p)
$g.DrawImage($src, 0, 0, $n, $n)
$b.Save("$PSScriptRoot\filigrane.png", [Drawing.Imaging.ImageFormat]::Png)
$src.Dispose()
