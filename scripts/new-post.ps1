param(
    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string]$Title,

    [ValidatePattern('^[a-z0-9]+(-[a-z0-9]+)*$')]
    [string]$Slug
)

$ErrorActionPreference = 'Stop'
$portfolioRoot = Split-Path -Parent $PSScriptRoot
try {
    $singapore = [TimeZoneInfo]::FindSystemTimeZoneById('Asia/Singapore')
} catch [TimeZoneNotFoundException] {
    $singapore = [TimeZoneInfo]::FindSystemTimeZoneById('Singapore Standard Time')
}
$timestamp = [TimeZoneInfo]::ConvertTime([DateTimeOffset]::UtcNow, $singapore)
$day = $timestamp.ToString('yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture)
$publishedAt = $timestamp.ToString('yyyy-MM-ddTHH:mm:sszzz', [Globalization.CultureInfo]::InvariantCulture)

if (-not $Slug) {
    $normalTitle = $Title.Normalize([Text.NormalizationForm]::FormD) -replace '\p{Mn}', ''
    $Slug = ($normalTitle.ToLowerInvariant() -replace '[^a-z0-9]+', '-').Trim('-')
    if (-not $Slug) { throw 'Provide a URL slug with -Slug.' }
}

$name = "$day-$Slug"
$posts = Join-Path $portfolioRoot 'content/posts'
$bundle = Join-Path $posts $name
if (Test-Path -LiteralPath (Join-Path $posts "$name.md")) {
    throw "An article already uses the URL /posts/$name/."
}
New-Item -ItemType Directory -Path $bundle -Force | Out-Null
$destination = Join-Path $bundle 'index.md'
$yamlTitle = ConvertTo-Json -InputObject $Title -Compress
$frontMatter = @"
---
title: $yamlTitle
date: $publishedAt
draft: true
tags: []
---

"@

$file = [IO.File]::Open($destination, [IO.FileMode]::CreateNew)
try {
    $bytes = [Text.UTF8Encoding]::new($false).GetBytes($frontMatter)
    $file.Write($bytes, 0, $bytes.Length)
} finally {
    $file.Dispose()
}
Write-Output $destination
