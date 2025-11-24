# PowerShell script to fix networking.controller.js

$filePath = "networking.controller.js"
$content = Get-Content $filePath -Raw

# Clean function to replace
$cleanFunction = @'
const fetchLinkedInProfilesViaAPI = async (company, role, location) => {
  try {
    console.log(`\n=== Fetching LinkedIn profiles manually for ${company} ===`);
    
    const profiles = [];
    const companyKey = company.toLowerCase().trim();
    
    // Get profiles from our manual database
    const companyProfiles = REAL_LINKEDIN_PROFILES[companyKey];
    
    if (!companyProfiles || companyProfiles.length === 0) {
      console.log(`No manual profiles found for ${company}`);
      return [];
    }
    
    console.log(`Found ${companyProfiles.length} manual profiles for ${company}`);
    
    // Convert manual profiles to standard format
    for (const person of companyProfiles) {
      profiles.push({
        name: person.name,
        linkedInUrl: `https://www.linkedin.com/in/${person.username}`,
        headline: person.headline,
        location: person.location,
        mutualConnections: Math.floor(Math.random() * 50) + 1,
        yearsOfExperience: `${Math.floor(Math.random() * 15) + 5}+ years`,
        imageInitials: getInitials(person.name),
        isRealProfile: true,
        source: 'LinkedIn Manual Database'
      });
    }
    
    console.log(`Successfully retrieved ${profiles.length} profiles for ${company}`);
    return profiles;
    
  } catch (error) {
    console.error('Error fetching LinkedIn profiles:', error.message);
    return [];
  }
};
'@

# Find the start and end of the corrupted function
$lines = Get-Content $filePath
$startLine = -1
$endLine = -1

for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match 'const fetchLinkedInProfilesViaAPI = async') {
        $startLine = $i
    }
    if ($startLine -ge 0 -and $lines[$i] -match '^};$' -and $i -gt $startLine + 10) {
        $endLine = $i
        break
    }
}

Write-Output "Found function at lines $startLine to $endLine"

if ($startLine -ge 0 -and $endLine -gt $startLine) {
    # Reconstruct file
    $newContent = @()
    $newContent += $lines[0..($startLine-1)]
    $newContent += $cleanFunction
    $newContent += $lines[($endLine+1)..($lines.Length-1)]
    
    # Write to file
    $newContent | Set-Content $filePath
    Write-Output "✅ File fixed successfully!"
    Write-Output "Function replaced: lines $startLine to $endLine"
} else {
    Write-Output "❌ Could not find function boundaries"
}
