# QC: ffprobe specs, EBU R128 + true peak, black/frozen detection, full decode check, 3x3 contact sheet
$R = 'E:\AI\GrokStudio\remotion_rd'; $O = "$R\output"; $Q = "$R\qc"
$rep = @()
foreach ($n in 'variant_a_3d_cinema', 'variant_b_hybrid_cinema') {
  $f = "$O\$n.mp4"; if (!(Test-Path $f)) { continue }
  $pr = ffprobe -v error -show_entries "stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,color_space,color_primaries,color_transfer,color_range,bit_rate,nb_frames,sample_rate,channels:format=duration,size,bit_rate" -of json $f | ConvertFrom-Json
  $eb = ffmpeg -hide_banner -nostats -i $f -map 0:a -af ebur128=peak=true -f null - 2>&1 | Out-String
  $I = [regex]::Matches($eb, 'I:\s+(-?[\d\.]+) LUFS') | Select -Last 1 | % { $_.Groups[1].Value }
  $TP = [regex]::Matches($eb, 'Peak:\s+(-?[\d\.]+) dBFS') | Select -Last 1 | % { $_.Groups[1].Value }
  $LRA = [regex]::Matches($eb, 'LRA:\s+(-?[\d\.]+) LU') | Select -Last 1 | % { $_.Groups[1].Value }
  $bd = ffmpeg -hide_banner -nostats -i $f -map 0:v -vf "blackdetect=d=1.0:pix_th=0.04,freezedetect=n=0.0005:d=3" -an -f null - 2>&1 | Out-String
  $black = ([regex]::Matches($bd, 'black_start:([\d\.]+) black_end:([\d\.]+)') | % { "$($_.Groups[1].Value)-$($_.Groups[2].Value)" }) -join ', '
  $frz = ([regex]::Matches($bd, 'freeze_start: ([\d\.]+)') | % { $_.Groups[1].Value }) -join ', '
  $dec = ffmpeg -v error -i $f -f null - 2>&1 | Out-String
  $v = $pr.streams | ? { $_.codec_name -match 'h264' }; $a = $pr.streams | ? { $_.codec_name -eq 'aac' }
  $rep += [pscustomobject]@{file = $f; size_MB = [math]::Round($pr.format.size / 1MB, 1); duration = [math]::Round([double]$pr.format.duration, 2); video = "$($v.codec_name) $($v.profile) $($v.width)x$($v.height) $($v.r_frame_rate) $($v.pix_fmt) cs=$($v.color_space)/$($v.color_primaries)/$($v.color_transfer) range=$($v.color_range) frames=$($v.nb_frames) vbitrate=$([math]::Round($v.bit_rate/1e6,1))Mbps"; audio = "$($a.codec_name) $($a.sample_rate)Hz ch=$($a.channels)"; LUFS_I = $I; TruePeak_dBTP = $TP; LRA = $LRA; black_segments = $black; freezes = $frz; decode_errors = ($dec.Trim().Length)}
  # 3x3 contact sheet (9 key frames across 3 min)
  $tmp = "$Q\_cs"; Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue; New-Item -ItemType Directory $tmp | Out-Null
  $ts = 9, 27, 47, 66, 86, 110, 128, 145, 172; $i = 0
  foreach ($s in $ts) { ffmpeg -v error -y -ss $s -i $f -frames:v 1 -vf "scale=640:360,drawtext=text='$([math]::Floor($s/60))m$('{0:D2}' -f ($s%60))s':x=10:y=10:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.55:fontfile='C\:/Windows/Fonts/arial.ttf'" ("$tmp\{0:D2}.png" -f $i); $i++ }
  $sheet = if ($n -match 'variant_a') { "$Q\variant_a_sheet.png" } else { "$Q\variant_b_sheet.png" }
  ffmpeg -v error -y -i "$tmp\%02d.png" -vf "tile=3x3" -frames:v 1 $sheet; Remove-Item $tmp -Recurse -Force
}
$rep | Format-List | Out-String -Width 300 | Tee-Object "$Q\qc_report.txt"
