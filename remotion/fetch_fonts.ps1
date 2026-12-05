$F='E:\AI\GrokStudio\remotion_rd\proj\public\fonts'; New-Item -ItemType Directory -Force $F | Out-Null
$base='https://raw.githubusercontent.com/google/fonts/main/ofl'
$list=@(
 @("$base/playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf","PlayfairDisplay.ttf"),
 @("$base/playfairdisplay/PlayfairDisplay-Italic%5Bwght%5D.ttf","PlayfairDisplay-Italic.ttf"),
 @("$base/ibmplexmono/IBMPlexMono-Regular.ttf","IBMPlexMono-Regular.ttf"),
 @("$base/ibmplexmono/IBMPlexMono-Medium.ttf","IBMPlexMono-Medium.ttf"),
 @("https://raw.githubusercontent.com/google/fonts/main/apache/specialelite/SpecialElite-Regular.ttf","SpecialElite-Regular.ttf"),
 @("$base/oldstandardtt/OldStandard-Bold.ttf","OldStandard-Bold.ttf")
)
foreach($x in $list){ Invoke-WebRequest -Uri $x[0] -OutFile (Join-Path $F $x[1]) -UseBasicParsing; "{0} {1}" -f $x[1], (Get-Item (Join-Path $F $x[1])).Length }
Copy-Item 'E:\AI\GrokStudio\brand\fonts\Bebas Neue\BebasNeue-Regular.ttf' $F
Copy-Item 'E:\AI\GrokStudio\brand\fonts\Inter\Inter-VariableFont_opsz,wght.ttf' "$F\Inter.ttf"
Get-ChildItem $F | Select Name,Length
