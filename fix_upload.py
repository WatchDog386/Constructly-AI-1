
with open('src/pages/UploadPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Remove Card imports
content = content.replace(
    'import {\n  Card,\n  CardContent,\n  CardHeader,\n  CardTitle,\n  CardDescription,\n} from "@/components/ui/card";\nimport { Button } from "@/components/ui/button";',
    'import {\n  Button,\n} from "@/components/ui/button";'
)

# 2. AnalysisProgress: Card -> div
content = content.replace(
    '    <Card className="mb-8">\n      <CardContent className="p-6">\n        <div className="flex justify-between items-center mb-6">',
    '    <div className="mb-8">\n      <div className="p-6">\n        <div className="flex justify-between items-center mb-6">'
)
content = content.replace(
    '        </span>\n      )}\n    </motion.p>\n  </CardContent>\n</Card>\n);\n};',
    '        </span>\n      )}\n    </motion.p>\n  </div>\n</div>\n);\n};'
)

# 3. ErrorDisplay: Card -> div
content = content.replace(
    '  return (\n    <Card className="mb-8">\n      <CardContent className="p-6">\n        <div className="flex items-center space-x-4 mb-4">',
    '  return (\n    <div className="mb-8">\n      <div className="p-6">\n        <div className="flex items-center space-x-4 mb-4">'
)
content = content.replace(
    '      )}\n    </div>\n  </CardContent>\n</Card>\n);\n};',
    '      )}\n    </div>\n  </div>\n</div>\n);\n};'
)

# 4. WallDimensionsEditor: Card -> div
content = content.replace(
    '  return (\n    <Card className="mb-8 border border-border">\n      <CardHeader className="bg-muted/30 rounded-t-3xl">\n        <CardTitle className="text-lg flex items-center">',
    '  return (\n    <div className="mb-8">\n      <div>\n        <h3 className="text-lg font-semibold mb-4 flex items-center">'
)
content = content.replace(
    '          </CardTitle>\n      </CardHeader>\n      <CardContent className="pt-6 space-y-6">\n        <div>',
    '          </h3>\n        </div>\n        <div className="space-y-6">\n          <div>'
)
content = content.replace(
    '        </div>\n      </CardContent>\n    </Card>\n  );\n};\n\n// ========== Confirmation Fields ==========',
    '        </div>\n      </div>\n    </div>\n  );\n};\n\n// ========== Confirmation Fields =========='
)

# 5. ConfirmationFields: Card -> div
content = content.replace(
    '  return (\n    <Card className="mb-8">\n      <CardHeader className="rounded-t-lg">\n        <CardTitle className="text-lg flex items-center">',
    '  return (\n    <div className="mb-8">\n      <div>\n        <h3 className="text-lg font-semibold mb-4 flex items-center">'
)
content = content.replace(
    '          </CardTitle>\n      </CardHeader>\n      <CardContent className="pt-6 space-y-6">\n        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">',
    '          </h3>\n        </div>\n        <div className="space-y-6">\n          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">'
)
content = content.replace(
    '        </div>\n      </CardContent>\n    </Card>\n  );\n};\n// ========== Doors',
    '        </div>\n      </div>\n    </div>\n  );\n};\n// ========== Doors'
)

# 6. BBSTable: Card -> div
content = content.replace(
    '  return (\n    <Card className="mb-8 border border-border">\n      <CardHeader className="bg-muted/30 rounded-t-lg">\n        <CardTitle className="text-lg flex items-center">',
    '  return (\n    <div className="mb-8">\n      <div>\n        <h3 className="text-lg font-semibold mb-2 flex items-center">'
)
content = content.replace(
    '          </span>\n        </CardDescription>\n      </CardHeader>\n      <CardContent className="pt-6">\n        <div className="overflow-x-auto">',
    '          </span>\n        </p>\n      </div>\n        <div className="overflow-x-auto">'
)
content = content.replace(
    '        </div>\n      </CardContent>\n    </Card>\n  );\n};\n\n// ========== Main UploadPlan Component ==========',
    '        </div>\n      </div>\n    </div>\n  );\n};\n\n// ========== Main UploadPlan Component =========='
)

# 7. Plan preview Card -> div
content = content.replace(
    '                  {previewUrl && (\n                    <Card\n                      onClick={() => setShowPreviewModal(true)}\n                      className="cursor-pointer border p-1 border-slate-200 dark:border-slate-600 overflow-hidden"\n                    >\n                      <CardHeader className="pb-3">\n                        <CardTitle className="text-lg flex items-center">',
    '                  {previewUrl && (\n                    <div\n                      onClick={() => setShowPreviewModal(true)}\n                      className="cursor-pointer overflow-hidden"\n                    >\n                      <h3 className="text-lg font-semibold mb-3 flex items-center">'
)
content = content.replace(
    '                        </CardTitle>\n                      </CardHeader>\n                      <CardContent className="p-0">',
    '                        </h3>\n                      </div>'
)
content = content.replace(
    '                        </div>\n                      </CardContent>\n                    </Card>\n                  )}',
    '                        </div>\n                      </div>\n                    </div>\n                  )}'
)

with open('src/pages/UploadPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('Done')
