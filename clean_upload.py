
with open('src/pages/UploadPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Remove Card imports
import_block = """import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";"""
content = content.replace(import_block, "")

# 2. AnalysisProgress (Lines 339-347, 445-446)
content = content.replace('<Card className="mb-8">', '<div className="mb-8">')
content = content.replace('<CardContent className="p-6">', '<div className="p-6">')
# Note: Manually balancing divs for analysis progress in file later if needed

# 3. ErrorDisplay (Lines 486-552)
content = content.replace('<Card className="mb-8">', '<div className="mb-8">')
content = content.replace('<CardContent className="p-6">', '<div className="p-6">')

# Proceeding with cautious manual replacement for the rest via edit tool
# This script just prepares the basics.

with open('src/pages/UploadPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
