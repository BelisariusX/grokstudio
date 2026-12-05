# GrokStudio remotion_rd: full render + master + QC for Variant A and B. All paths on E:.
param([string]$Only = 'AB')
$ErrorActionPreference = 'Continue'
$R = 'E:\AI\GrokStudio\remotion_rd'; $P = "$R\proj"; $O = "$R\output"; $W = "$R\work"; $Q = "$R\qc"
New-Item -ItemType Directory -Force $O, $W, $Q | Out-Null
$env:npm_config_cache = "$R\.npm-cache"; $env:TEMP = "$R\.tmp"; $env:TMP = "$R\.tmp"
$log = "$R\render_log.txt"
function L($m) { $s = "[{0}] {1}" -f (Get-Date -Format 'HH:mm:ss'), $m; Add-Content $log $s; Write-Output $s }
$cores = [int]$env:NUMBER_OF_PROCESSORS; $conc = [math]::Max(2, [math]::Min(8, [math]::Floor($cores / 2)))
L "cores=$cores concurrency=$conc"
cd $P

# ---- audio master (shared) ----
$t = Get-Date
$j = ffmpeg -hide_banner -i "$R\audio\premix.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | Out-String
$js = $j.Substring($j.LastIndexOf('{')); $js = $js.Substring(0, $js.IndexOf('}') + 1) | ConvertFrom-Json
ffmpeg -v error -y -i "$R\audio\premix.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$($js.input_i):measured_TP=$($js.input_tp):measured_LRA=$($js.input_lra):measured_thresh=$($js.input_thresh):offset=$($js.target_offset):linear=true,aresample=48000,alimiter=limit=0.84:level=false" -ar 48000 -c:a pcm_s24le "$W\master.wav"
L ("audio master {0:N1}s (input I={1} TP={2})" -f ((Get-Date) - $t).TotalSeconds, $js.input_i, $js.input_tp)

if ($Only -match 'A') {
  $t = Get-Date
  npx remotion render src/index.ts VariantA "$W\a_raw.mp4" --gl=angle --codec=h264 --crf=16 --x264-preset=slow --color-space=bt709 --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=95 --muted --concurrency=$conc --timeout=180000 2>&1 | Select-String -Pattern 'Rendered 5400|Encoded|Error|error' | Select -Last 5 | % { L $_.Line }
  $ta = ((Get-Date) - $t).TotalSeconds; L ("A remotion render {0:N0}s" -f $ta)
  $t = Get-Date
  ffmpeg -v error -y -i "$W\a_raw.mp4" -i "$W\master.wav" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart "$O\variant_a_3d_cinema.mp4"
  L ("A mux {0:N0}s" -f ((Get-Date) - $t).TotalSeconds)
}
if ($Only -match 'B') {
  $t = Get-Date
  npx remotion render src/index.ts VariantB "$W\b_raw.mp4" --gl=angle --codec=h264 --crf=12 --x264-preset=fast --color-space=bt709 --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=95 --muted --concurrency=$conc --timeout=180000 2>&1 | Select-String -Pattern 'Rendered 5400|Encoded|Error|error' | Select -Last 5 | % { L $_.Line }
  $tb = ((Get-Date) - $t).TotalSeconds; L ("B remotion render {0:N0}s" -f $tb)
  # cinema grade: split-tone obsidian shadows / amber highlights, gentle S-curve, fine grain; GPU libplacebo pass then AMF encode
  $grade = "colorbalance=rs=-0.03:gs=-0.005:bs=0.045:rh=0.05:gh=0.015:bh=-0.05,curves=master='0/0 0.06/0.035 0.5/0.49 0.86/0.89 1/0.975',eq=saturation=0.94,noise=c0s=3:c0f=t"
  $t = Get-Date
  ffmpeg -v error -y -init_hw_device vulkan=vk -filter_hw_device vk -i "$W\b_raw.mp4" -i "$W\master.wav" -filter_complex "[0:v]$grade,libplacebo=w=1920:h=1080:contrast=1.04:saturation=1.0:deband=true:colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv:format=yuv420p[v]" -map "[v]" -map 1:a:0 -c:v h264_amf -usage transcoding -quality quality -rc vbr_peak -b:v 26M -maxrate 34M -bufsize 52M -profile:v high -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart "$O\variant_b_hybrid_cinema.mp4" 2>&1 | % { L $_ }
  if (!(Test-Path "$O\variant_b_hybrid_cinema.mp4") -or (Get-Item "$O\variant_b_hybrid_cinema.mp4").Length -lt 1MB) {
    L "libplacebo path failed -> CPU grade + AMF"
    ffmpeg -v error -y -i "$W\b_raw.mp4" -i "$W\master.wav" -filter_complex "[0:v]$grade,eq=contrast=1.04,format=yuv420p[v]" -map "[v]" -map 1:a:0 -c:v h264_amf -usage transcoding -quality quality -rc vbr_peak -b:v 26M -maxrate 34M -bufsize 52M -profile:v high -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart "$O\variant_b_hybrid_cinema.mp4" 2>&1 | % { L $_ }
  }
  L ("B grade+AMF encode {0:N0}s" -f ((Get-Date) - $t).TotalSeconds)
}
L "ALL DONE"
