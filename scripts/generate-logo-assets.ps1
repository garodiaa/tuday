# Regenerate app icons from the supplied artwork without changing its design.
Add-Type -AssemblyName System.Drawing
$projectRoot = Split-Path $PSScriptRoot -Parent
$source = [System.Drawing.Image]::FromFile((Join-Path $projectRoot 'public/newlogo.png'))

function Export-LogoAsset {
    param([string]$Path, [int]$Size, [double]$Scale = 1, [bool]$Opaque = $false)

    $bitmap = [System.Drawing.Bitmap]::new($Size, $Size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $attributes = [System.Drawing.Imaging.ImageAttributes]::new()
    try {
        if ($Opaque) { $graphics.Clear([System.Drawing.Color]::White) }
        else { $graphics.Clear([System.Drawing.Color]::Transparent) }
        $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
        $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $attributes.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
        $ratio = $Size * $Scale / [Math]::Max($source.Width, $source.Height)
        $width = [int][Math]::Round($source.Width * $ratio)
        $height = [int][Math]::Round($source.Height * $ratio)
        $destination = [System.Drawing.Rectangle]::new(
            [int][Math]::Floor(($Size - $width) / 2),
            [int][Math]::Floor(($Size - $height) / 2), $width, $height)
        $graphics.DrawImage($source, $destination, 0, 0, $source.Width, $source.Height,
            [System.Drawing.GraphicsUnit]::Pixel, $attributes)
        $bitmap.Save((Join-Path $projectRoot $Path), [System.Drawing.Imaging.ImageFormat]::Png)
    }
    finally {
        $attributes.Dispose()
        $graphics.Dispose()
        $bitmap.Dispose()
    }
}

try {
    Export-LogoAsset 'src/assets/logo.png' 256
    Export-LogoAsset 'public/favicon.png' 32
    Export-LogoAsset 'public/apple-touch-icon.png' 180 -Opaque $true
    Export-LogoAsset 'public/pwa-192x192.png' 192
    Export-LogoAsset 'public/pwa-512x512.png' 512
    # Keep the entire mark inside the maskable icon's central safe circle.
    Export-LogoAsset 'public/pwa-maskable-512x512.png' 512 -Scale 0.7 -Opaque $true
}
finally {
    $source.Dispose()
}
