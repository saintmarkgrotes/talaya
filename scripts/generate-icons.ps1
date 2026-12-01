# Render the simple vector notebook mark into Expo's required PNG assets.
Add-Type -AssemblyName System.Drawing
$assetDirectory = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../assets'))

function Write-NotebookIcon([string]$Name, [int]$Size, [bool]$Transparent, [bool]$Monochrome) {
    $bitmap = New-Object System.Drawing.Bitmap($Size, $Size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.ScaleTransform(($Size / 1024.0), ($Size / 1024.0))
    $cream = [System.Drawing.ColorTranslator]::FromHtml('#FAF8F3')
    $sage = [System.Drawing.ColorTranslator]::FromHtml('#839779')
    $ink = [System.Drawing.ColorTranslator]::FromHtml('#4F6247')
    if ($Monochrome) { $sage = [System.Drawing.Color]::Black; $ink = $sage }
    if ($Transparent) { $graphics.Clear([System.Drawing.Color]::Transparent) } else { $graphics.Clear($cream) }
    $cover = New-Object System.Drawing.Drawing2D.GraphicsPath
    $cover.AddArc(300, 240, 80, 80, 180, 90)
    $cover.AddArc(644, 240, 80, 80, 270, 90)
    $cover.AddArc(644, 704, 80, 80, 0, 90)
    $cover.AddArc(300, 704, 80, 80, 90, 90)
    $cover.CloseFigure()
    $pen = New-Object System.Drawing.Pen($ink, 24)
    $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $graphics.DrawPath($pen, $cover)
    $graphics.DrawLine($pen, 392, 252, 392, 772)
    $graphics.DrawLine($pen, 462, 416, 632, 416)
    $graphics.DrawLine($pen, 462, 480, 632, 480)
    $graphics.DrawLine($pen, 462, 544, 572, 544)
    $brush = New-Object System.Drawing.SolidBrush($sage)
    $graphics.FillEllipse($brush, 592, 638, 40, 40)
    $bitmap.Save((Join-Path $assetDirectory $Name), [System.Drawing.Imaging.ImageFormat]::Png)
    $brush.Dispose(); $pen.Dispose(); $cover.Dispose(); $graphics.Dispose(); $bitmap.Dispose()
}

Write-NotebookIcon 'icon.png' 1024 $false $false
Write-NotebookIcon 'android-icon-foreground.png' 1024 $true $false
Write-NotebookIcon 'android-icon-monochrome.png' 1024 $true $true
Write-NotebookIcon 'splash-icon.png' 1024 $true $false
Write-NotebookIcon 'favicon.png' 64 $false $false
