on open location theURL
	set urlText to theURL as text
	try
		if urlText starts with "dock-terminal:" then
			set dirPath to normalizedPath(pathFromURL(urlText, "dock-terminal"))
			do shell script "open -a Terminal " & quoted form of ("file://" & dirPath)
		else if urlText starts with "dock-finder:" then
			set dirPath to normalizedPath(pathFromURL(urlText, "dock-finder"))
			do shell script "open -a Finder " & quoted form of dirPath
		end if
	on error errMsg number errNum
		do shell script "logger -t DockTerminalHandler " & quoted form of ("error " & errNum & ": " & errMsg & " url=" & urlText)
	end try
end open location

on pathFromURL(urlText, scheme)
	set legacyPrefix to scheme & "://open/"
	set schemeDouble to scheme & "://"
	set schemeSingle to scheme & ":/"
	if urlText starts with legacyPrefix then
		return text ((length of legacyPrefix) + 1) thru -1 of urlText
	else if urlText starts with schemeDouble then
		return text ((length of schemeDouble) + 1) thru -1 of urlText
	else if urlText starts with schemeSingle then
		return text ((length of schemeSingle) + 1) thru -1 of urlText
	end if
	return ""
end pathFromURL

on normalizedPath(pathPart)
	if pathPart is "" then return "/"
	repeat while pathPart starts with "//"
		set pathPart to text 2 thru -1 of pathPart
	end repeat
	if pathPart does not start with "/" then set pathPart to "/" & pathPart
	return pathPart
end normalizedPath
