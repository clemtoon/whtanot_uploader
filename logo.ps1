# Icône 180x180 pixel art : Game Boy Color violette avec une Poké Ball à l'écran (grille 20x20, pixels de 9 px)
Add-Type -AssemblyName System.Drawing
$grille = @(
  '....................',
  '...KKKKKKKKKKKKKK...',
  '...KVVVVVVVVVVVVK...',
  '...KVSSSSSSSSSSVK...',
  '...KVSGGGGGGGGSVK...',
  '...KVSGGKKKKGGSVK...',
  '...KVSGKRRRRKGSVK...',
  '...KVSGKRRRRKGSVK...',
  '...KVSGKKWWKKGSVK...',
  '...KVSGKWWWWKGSVK...',
  '...KVSGGKKKKGGSVK...',
  '...KVSGGGGGGGGSVK...',
  '...KVSSSSSSSSSSVK...',
  '...KVVVVVVVVVVVVK...',
  '...KVVKVVVVVVVVVK...',
  '...KVKKKVVVVVVRVK...',
  '...KVVKVVVVVVRVVK...',
  '...KVVVVVVVVVVVVK...',
  '...KKKKKKKKKKKKKK...',
  '....................'
)
$couleurs = @{ '.' = '#ffcf3f'; 'K' = '#181020'; 'V' = '#7b5cd6'; 'S' = '#3a3550'; 'G' = '#9ad7c8'; 'R' = '#e0245e'; 'W' = '#f8f8f0' }
$b = New-Object Drawing.Bitmap 180, 180
$g = [Drawing.Graphics]::FromImage($b)
for ($y = 0; $y -lt 20; $y++) { for ($x = 0; $x -lt 20; $x++) {
  $g.FillRectangle((New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml($couleurs[[string]$grille[$y][$x]]))), $x * 9, $y * 9, 9, 9)
} }
$b.Save("$PSScriptRoot\apple-touch-icon.png", [Drawing.Imaging.ImageFormat]::Png)
