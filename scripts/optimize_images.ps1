Add-Type -AssemblyName System.Drawing

$sourceDir = Join-Path $PSScriptRoot "..\assets\images\originals"
$optDir = Join-Path $PSScriptRoot "..\assets\images\optimized"
$thumbDir = Join-Path $PSScriptRoot "..\assets\images\thumbs"

[System.IO.Directory]::CreateDirectory($optDir) | Out-Null
[System.IO.Directory]::CreateDirectory($thumbDir) | Out-Null

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }

function Save-ResizedImage {
    param(
        [System.Drawing.Image]$Image,
        [string]$DestinationPath,
        [int]$MaxWidth,
        [int]$MaxHeight,
        [long]$Quality = 85
    )

    $origWidth = $Image.Width
    $origHeight = $Image.Height

    $ratioX = $MaxWidth / $origWidth
    $ratioY = $MaxHeight / $origHeight
    $ratio = [Math]::Min($ratioX, $ratioY)

    if ($ratio -ge 1.0) {
        $newWidth = $origWidth
        $newHeight = $origHeight
    } else {
        $newWidth = [int][Math]::Round($origWidth * $ratio)
        $newHeight = [int][Math]::Round($origHeight * $ratio)
    }

    $destBitmap = New-Object System.Drawing.Bitmap($newWidth, $newHeight, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $destBitmap.SetResolution($Image.HorizontalResolution, $Image.VerticalResolution)

    $graphics = [System.Drawing.Graphics]::FromImage($destBitmap)
    $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

    $graphics.DrawImage($Image, 0, 0, $newWidth, $newHeight)
    $graphics.Dispose()

    $encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, $Quality)

    $destBitmap.Save($DestinationPath, $jpegCodec, $encoderParams)
    $destBitmap.Dispose()
    $encoderParams.Dispose()
}

$images = Get-ChildItem $sourceDir -Filter "*.JPG"
Write-Host "Found $($images.Count) original images to process..."

$count = 0
foreach ($file in $images) {
    $count++
    $srcImg = [System.Drawing.Image]::FromFile($file.FullName)
    
    $optPath = Join-Path $optDir ($file.BaseName.ToLower() + ".jpg")
    $thumbPath = Join-Path $thumbDir ($file.BaseName.ToLower() + "_thumb.jpg")

    # Optimized version: Max 1800px width/height, 84% quality
    Save-ResizedImage -Image $srcImg -DestinationPath $optPath -MaxWidth 1800 -MaxHeight 1800 -Quality 84

    # Thumbnail version: Max 600px width/height, 80% quality
    Save-ResizedImage -Image $srcImg -DestinationPath $thumbPath -MaxWidth 600 -MaxHeight 600 -Quality 80

    $srcImg.Dispose()
    Write-Host "[$count/$($images.Count)] Processed $($file.Name) -> $(Split-Path $optPath -Leaf), $(Split-Path $thumbPath -Leaf)"
}

Write-Host "Image optimization complete!"
