#!/bin/bash

echo "╔══════════════════════════════════════════════════════════╗"
echo "║     🧪 Comprehensive Pre-Package Testing Suite          ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""

FAILED=0

# Test 1: Clean build
echo "1️⃣  Testing Clean Build..."
rm -rf dist/ dist-test/
npm run build > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "   ✅ TypeScript compilation successful"
else
    echo "   ❌ Build failed"
    FAILED=$((FAILED + 1))
fi

# Test 2: Verify dist files
echo ""
echo "2️⃣  Checking Build Output..."
if [ -f "dist/cli.js" ] && [ -f "dist/config.js" ] && [ -f "dist/dashboard.js" ]; then
    echo "   ✅ All compiled files present"
    ls dist/*.js | wc -l | xargs echo "   📦 Generated" "JS files"
    ls dist/*.d.ts | wc -l | xargs echo "   📦 Generated" "type declaration files"
else
    echo "   ❌ Missing compiled files"
    FAILED=$((FAILED + 1))
fi

# Test 3: Check executable permissions
echo ""
echo "3️⃣  Verifying CLI Executable..."
if [ -x "dist/cli.js" ]; then
    echo "   ✅ CLI is executable"
else
    echo "   ⚠️  Setting executable permissions..."
    chmod +x dist/cli.js
    echo "   ✅ Permissions fixed"
fi

# Test 4: Test suite
echo ""
echo "4️⃣  Running Test Suite..."
npm test > /tmp/test-output.txt 2>&1
if grep -q "fail 0" /tmp/test-output.txt; then
    grep "tests\|pass\|fail" /tmp/test-output.txt | tail -3 | sed 's/^/   /'
    echo "   ✅ All tests passing"
else
    echo "   ❌ Tests failed"
    cat /tmp/test-output.txt
    FAILED=$((FAILED + 1))
fi

# Test 5: TypeScript type checking
echo ""
echo "5️⃣  TypeScript Type Checking..."
npx tsc --noEmit > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "   ✅ No type errors"
else
    echo "   ❌ Type errors found"
    npx tsc --noEmit
    FAILED=$((FAILED + 1))
fi

# Test 6: CLI commands
echo ""
echo "6️⃣  Testing CLI Commands..."

# Help
node dist/cli.js --help > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "   ✅ --help works"
else
    echo "   ❌ --help failed"
    FAILED=$((FAILED + 1))
fi

# Init
node dist/cli.js init > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "   ✅ init works"
else
    echo "   ❌ init failed"
    FAILED=$((FAILED + 1))
fi

# Theme commands
node dist/cli.js theme list > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "   ✅ theme list works"
else
    echo "   ❌ theme list failed"
    FAILED=$((FAILED + 1))
fi

node dist/cli.js theme set minimal > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "   ✅ theme set works"
else
    echo "   ❌ theme set failed"
    FAILED=$((FAILED + 1))
fi

# Status (may exit 1 if health is low, that's OK)
node dist/cli.js status > /dev/null 2>&1
STATUS_EXIT=$?
if [ $STATUS_EXIT -eq 0 ] || [ $STATUS_EXIT -eq 1 ]; then
    echo "   ✅ status works (exit code: $STATUS_EXIT)"
else
    echo "   ❌ status failed unexpectedly (exit code: $STATUS_EXIT)"
    FAILED=$((FAILED + 1))
fi

# Test 7: Package.json validation
echo ""
echo "7️⃣  Validating package.json..."
if node -e "const pkg = require('./package.json'); if (!pkg.bin || !pkg.bin.ciberus) process.exit(1);" 2>/dev/null; then
    echo "   ✅ bin entry point configured"
else
    echo "   ❌ bin entry point missing"
    FAILED=$((FAILED + 1))
fi

if node -e "const pkg = require('./package.json'); if (pkg.bin.ciberus !== 'dist/cli.js') process.exit(1);" 2>/dev/null; then
    echo "   ✅ bin points to dist/cli.js"
else
    echo "   ❌ bin entry point incorrect"
    FAILED=$((FAILED + 1))
fi

# Test 8: Dependencies check
echo ""
echo "8️⃣  Checking Dependencies..."
if [ -d "node_modules/typescript" ] && [ -d "node_modules/ink" ] && [ -d "node_modules/react" ]; then
    echo "   ✅ All dependencies installed"
else
    echo "   ❌ Missing dependencies"
    FAILED=$((FAILED + 1))
fi

# Test 9: Documentation generation
echo ""
echo "9️⃣  Testing Documentation Generation..."
npm run docs > /dev/null 2>&1
if [ -f "docs/index.html" ]; then
    echo "   ✅ TypeDoc documentation generated"
else
    echo "   ❌ Documentation generation failed"
    FAILED=$((FAILED + 1))
fi

# Test 10: Dev mode test
echo ""
echo "🔟 Testing Development Mode..."
timeout 2 npm run dev -- --help > /dev/null 2>&1
if [ $? -eq 0 ] || [ $? -eq 124 ]; then
    echo "   ✅ tsx dev mode works"
else
    echo "   ❌ tsx dev mode failed"
    FAILED=$((FAILED + 1))
fi

# Summary
echo ""
echo "╔══════════════════════════════════════════════════════════╗"
if [ $FAILED -eq 0 ]; then
    echo "║     ✅ ALL TESTS PASSED! Ready to package! 🎉           ║"
else
    echo "║     ❌ $FAILED TEST(S) FAILED - Fix before packaging      ║"
fi
echo "╚══════════════════════════════════════════════════════════╝"

exit $FAILED
