$ErrorActionPreference = "Stop"
$root = git rev-parse --show-toplevel
if (!$root) { throw "Open the repository first." }
$node = (New-Object -ComObject Scripting.FileSystemObject).GetFile((Get-Command node.exe).Source).ShortPath
if ($node.Contains(" ")) { throw "A Node executable path without spaces is required." }
$target = Join-Path $root ".git/hooks/pre-commit"
if (Test-Path $target) { throw "A hook already exists. Review it before changing it." }
$hook = (Get-Content (Join-Path $root ".githooks/pre-commit") -Raw).Replace("#!/usr/bin/env node","#!"+$node.Replace("\","/")).Replace("../scripts/check-private.mjs","../../scripts/check-private.mjs")
[IO.File]::WriteAllText($target,$hook)
git hook run pre-commit
