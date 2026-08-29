Add-Type -AssemblyName System.Drawing

$ogWidth = 1200
$ogHeight = 630
$ogBmp = New-Object System.Drawing.Bitmap $ogWidth, $ogHeight, ([System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$g = [System.Drawing.Graphics]::FromImage($ogBmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality

$bgPhotoPath = Join-Path $PSScriptRoot "..\assets\images\optimized\img_0959.jpg"
if (Test-Path $bgPhotoPath) {
    $bgImg = [System.Drawing.Image]::FromFile($bgPhotoPath)
    $rect = New-Object System.Drawing.Rectangle 0, 0, $ogWidth, $ogHeight
    $g.DrawImage($bgImg, $rect)
    $bgImg.Dispose()
}

$darkBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(190, 10, 10, 10))
$g.FillRectangle($darkBrush, 0, 0, $ogWidth, $ogHeight)
$darkBrush.Dispose()

$goldPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 255, 0)), 3
$g.DrawRectangle($goldPen, 24, 24, ($ogWidth - 48), ($ogHeight - 48))
$goldPen.Dispose()

$fontTitle = New-Object System.Drawing.Font "Georgia", 38, ([System.Drawing.FontStyle]::Bold)
$fontSub = New-Object System.Drawing.Font "Georgia", 22, ([System.Drawing.FontStyle]::Regular)
$fontDate = New-Object System.Drawing.Font "Arial", 16, ([System.Drawing.FontStyle]::Bold)

$whiteBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)
$yellowBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 255, 0))
$goldBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(201, 168, 76))

$sf = New-Object System.Drawing.StringFormat
$sf.Alignment = [System.Drawing.StringAlignment]::Center

$g.DrawString("Iyanuoluwadamilare", $fontTitle, $yellowBrush, [float]($ogWidth / 2), [float]170, $sf)
$g.DrawString("Elijah + Iyanu - 6th Wedding Anniversary", $fontSub, $whiteBrush, [float]($ogWidth / 2), [float]255, $sf)
$g.DrawString("Six Years of Love, Faith & Becoming", $fontDate, $goldBrush, [float]($ogWidth / 2), [float]325, $sf)
$g.DrawString("29 AUGUST 2020 -> FOREVER", $fontDate, $yellowBrush, [float]($ogWidth / 2), [float]395, $sf)

$g.Dispose()

$ogSavePath = Join-Path $PSScriptRoot "..\assets\images\og-preview.jpg"
$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$encParams = New-Object System.Drawing.Imaging.EncoderParameters 1
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 90L

$ogBmp.Save($ogSavePath, $jpegCodec, $encParams)
$ogBmp.Dispose()

# Create favicon.png
$favBmp = New-Object System.Drawing.Bitmap 64, 64
$gFav = [System.Drawing.Graphics]::FromImage($favBmp)
$gFav.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$bgDark = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(17, 17, 17))
$gFav.FillRectangle($bgDark, 0, 0, 64, 64)
$bgDark.Dispose()

$yPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 255, 0)), 2
$gFav.DrawEllipse($yPen, 4, 4, 56, 56)
$yPen.Dispose()

$fontFav = New-Object System.Drawing.Font "Georgia", 18, ([System.Drawing.FontStyle]::Bold)
$gFav.DrawString("ID", $fontFav, $yellowBrush, [float]32, [float]18, $sf)
$gFav.Dispose()

$favSavePath = Join-Path $PSScriptRoot "..\assets\favicon.png"
$favRootPath = Join-Path $PSScriptRoot "..\favicon.png"
$favBmp.Save($favSavePath, [System.Drawing.Imaging.ImageFormat]::Png)
$favBmp.Save($favRootPath, [System.Drawing.Imaging.ImageFormat]::Png)
$favBmp.Dispose()

Write-Host "Generated og-preview.jpg and favicon.png successfully!"
