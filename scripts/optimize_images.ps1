Add-Type -AssemblyName System.Drawing

$origDir = Join-Path $PSScriptRoot "..\assets\images\originals"
$optDir = Join-Path $PSScriptRoot "..\assets\images\optimized"
$thumbDir = Join-Path $PSScriptRoot "..\assets\images\thumbs"

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }

function Apply-ExifOrientation {
    param([System.Drawing.Image]$Image)

    if ($Image.PropertyIdList -contains 0x0112) {
        $prop = $Image.GetPropertyItem(0x0112)
        $orient = [BitConverter]::ToUInt16($prop.Value, 0)
        switch ($orient) {
            1 { } # Normal
            2 { $Image.RotateFlip([System.Drawing.RotateFlipType]::RotateNoneFlipX) }
            3 { $Image.RotateFlip([System.Drawing.RotateFlipType]::Rotate180FlipNone) }
            4 { $Image.RotateFlip([System.Drawing.RotateFlipType]::Rotate180FlipX) }
            5 { $Image.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipX) }
            6 { $Image.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipNone) }
            7 { $Image.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipX) }
            8 { $Image.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipNone) }
        }
        $Image.RemovePropertyItem(0x0112)
    }
}

function Save-ResizedImage {
    param(
        [System.Drawing.Image]$Image,
        [string]$DestinationPath,
        [int]$MaxWidth,
        [int]$MaxHeight,
        [long]$Quality = 85
    )

    $destFolder = Split-Path $DestinationPath -Parent
    if (-not (Test-Path $destFolder)) {
        [System.IO.Directory]::CreateDirectory($destFolder) | Out-Null
    }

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
    $destBitmap.SetResolution(72, 72)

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

$allFiles = Get-ChildItem -Recurse $origDir -File | Where-Object { $_.Extension -match "\.(jpg|jpeg)$" }
Write-Host "Found $($allFiles.Count) total images across categories to process..."

$count = 0
$rotatedCount = 0

foreach ($file in $allFiles) {
    $count++
    $category = $file.Directory.Name
    $srcImg = [System.Drawing.Image]::FromFile($file.FullName)
    
    $hadExif = $false
    if ($srcImg.PropertyIdList -contains 0x0112) {
        $prop = $srcImg.GetPropertyItem(0x0112)
        $orient = [BitConverter]::ToUInt16($prop.Value, 0)
        if ($orient -ne 1) {
            $hadExif = $true
            $rotatedCount++
        }
    }

    Apply-ExifOrientation -Image $srcImg

    # Clean base name (e.g. elijah-iyanu-2026-01.jpeg.jpeg -> elijah-iyanu-2026-01)
    $cleanName = $file.Name -replace "\.(jpeg|jpg|JPG|JPEG)+$", ""
    $cleanName = $cleanName.ToLower()

    # 1. Save in categorized folder
    $catOptPath = Join-Path (Join-Path $optDir $category) ($cleanName + ".jpg")
    $catThumbPath = Join-Path (Join-Path $thumbDir $category) ($cleanName + "_thumb.jpg")
    Save-ResizedImage -Image $srcImg -DestinationPath $catOptPath -MaxWidth 1800 -MaxHeight 1800 -Quality 85
    Save-ResizedImage -Image $srcImg -DestinationPath $catThumbPath -MaxWidth 600 -MaxHeight 600 -Quality 80

    # 2. Also save in root optimized & thumbs for direct compatibility
    $flatOptPath = Join-Path $optDir ($cleanName + ".jpg")
    $flatThumbPath = Join-Path $thumbDir ($cleanName + "_thumb.jpg")
    Save-ResizedImage -Image $srcImg -DestinationPath $flatOptPath -MaxWidth 1800 -MaxHeight 1800 -Quality 85
    Save-ResizedImage -Image $srcImg -DestinationPath $flatThumbPath -MaxWidth 600 -MaxHeight 600 -Quality 80

    $srcImg.Dispose()
    Write-Host "[$count/$($allFiles.Count)] [$category] $($file.Name) -> $cleanName.jpg (Rotated: $hadExif)"
}

Write-Host "--- OPTIMIZATION COMPLETE ---"
Write-Host "Total Processed: $($allFiles.Count)"
Write-Host "Total EXIF Rotations Applied: $rotatedCount"
