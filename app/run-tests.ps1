
$logFolder = "app/tests/logs"
$logFile = "$logFolder/log.txt"

# Create logs folder automatically
New-Item -ItemType Directory -Path $logFolder -Force | Out-Null

# Run tests and capture all output
$testOutput = deno test app/tests/student.test.js 2>&1
$testExitCode = $LASTEXITCODE

# Write test results to log.txt
"STUDENT VALIDATION TEST RESULTS" | Out-File $logFile
"Date: $(Get-Date)" | Out-File $logFile -Append
"========================================" | Out-File $logFile -Append

$testOutput | Out-File $logFile -Append

if ($testExitCode -eq 0) {
    "FINAL RESULT: ALL TESTS PASSED" | Out-File $logFile -Append
} else {
    "FINAL RESULT: SOME TESTS FAILED" | Out-File $logFile -Append
}

# Display results in terminal
$testOutput
Write-Host "Log saved to $logFile"
