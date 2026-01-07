# Ollama Integration - End-to-End Testing Guide

## Overview
This document provides comprehensive testing instructions for the Ollama integration with Primus Solutions platform. All features are now connected to real local Ollama models for actual AI functionality.

## Prerequisites

### 1. Install Ollama
```bash
# Download from https://ollama.ai
# Or use package manager:
# Windows: winget install Ollama.Ollama
# Mac: brew install ollama
# Linux: curl -fsSL https://ollama.ai/install.sh | sh
```

### 2. Start Ollama Service
```bash
ollama serve
```

### 3. Pull Required Models
```bash
# Recommended models (at least one):
ollama pull llama3.2        # Latest, best performance
ollama pull llama3          # Alternative
ollama pull mistral         # Alternative
ollama pull codellama       # For code-specific tasks
```

### 4. Verify Ollama is Running
```bash
# Check if Ollama is accessible
curl http://localhost:11434/api/tags

# Should return list of available models
```

## Testing Each Feature

### 1. Text Generator (Chat Interface)

**Location**: `/tools/text-generator`

**Test Cases**:

1. **Simple Conversation**
   - Input: "Hello, how are you?"
   - Expected: Friendly greeting response from Ollama
   - Verify: Response appears, credits deducted

2. **Code Generation**
   - Input: "Write a Python function to calculate fibonacci numbers"
   - Expected: Complete Python code with function definition
   - Verify: Code is properly formatted, includes docstring

3. **Creative Writing**
   - Input: "Write a short story about a robot learning to paint"
   - Expected: Creative narrative response
   - Verify: Response is coherent and creative

4. **Email Writing**
   - Input: "Write a professional email thanking a client"
   - Expected: Well-structured email with proper formatting
   - Verify: Includes greeting, body, closing

5. **Technical Explanation**
   - Input: "Explain quantum computing in simple terms"
   - Expected: Clear, educational explanation
   - Verify: Response is informative and accessible

6. **Multi-turn Conversation**
   - Turn 1: "My name is Alice"
   - Turn 2: "What is my name?"
   - Expected: Model remembers context from first turn
   - Verify: Response includes "Alice"

7. **Model Selection**
   - Change model dropdown
   - Send message
   - Expected: Uses selected model
   - Verify: Response quality may vary by model

**Real-life Test Scenarios**:
- ✅ Customer support conversation
- ✅ Content creation for blog post
- ✅ Technical documentation writing
- ✅ Code explanation and debugging help
- ✅ Email draft generation

### 2. Code Assistant

**Location**: `/tools/code-assistant`

**Test Cases**:

1. **Code Generation**
   - Action: Generate
   - Language: Python
   - Prompt: "Create a REST API endpoint using Flask"
   - Expected: Complete Flask code with proper structure
   - Verify: Code is executable, includes imports

2. **Code Explanation**
   - Action: Explain
   - Language: JavaScript
   - Code: Paste complex React component
   - Expected: Detailed explanation of code functionality
   - Verify: Explains each part clearly

3. **Code Debugging**
   - Action: Debug
   - Language: Python
   - Code: Paste code with intentional bug
   - Expected: Identifies bug and provides fix
   - Verify: Fixed code works correctly

4. **Code Optimization**
   - Action: Optimize
   - Language: Python
   - Code: Paste inefficient algorithm
   - Expected: Optimized version with better performance
   - Verify: Optimizations are valid

5. **Code Refactoring**
   - Action: Refactor
   - Language: TypeScript
   - Code: Paste messy code
   - Expected: Clean, maintainable refactored code
   - Verify: Functionality preserved, code cleaner

**Real-life Test Scenarios**:
- ✅ Generate API endpoints for new feature
- ✅ Explain legacy code to new team member
- ✅ Debug production bug
- ✅ Optimize slow database query
- ✅ Refactor technical debt

### 3. API Keys Management

**Location**: `/api-keys`

**Test Cases**:

1. **Create API Key**
   - Click "Add API Key"
   - Name: "Test Key"
   - Expiration: 1 Month
   - Quota: 10000 PTC
   - Daily Quota: 1000 PTC
   - Expected: Key created successfully
   - Verify: Key appears in list with correct settings

2. **View API Key**
   - Click eye icon on existing key
   - Expected: Full key revealed
   - Verify: Key format is correct (pk_live_... or pk_test_...)

3. **Copy API Key**
   - Click copy icon
   - Expected: Key copied to clipboard
   - Verify: Can paste key elsewhere

4. **Delete API Key**
   - Click delete icon
   - Confirm deletion
   - Expected: Key removed from list
   - Verify: Key no longer visible

5. **Quota Tracking**
   - Create key with limited quota
   - Use key for API calls
   - Expected: Quota usage updates
   - Verify: Progress bar shows usage

**Real-life Test Scenarios**:
- ✅ Create production API key with strict quotas
- ✅ Create development key with unlimited quota
- ✅ Rotate expired keys
- ✅ Monitor API usage via quota tracking

### 4. API Marketplace Integration

**Location**: `/api-marketplace`

**Test Cases**:

1. **View Available APIs**
   - Navigate to API Marketplace
   - Expected: List of all available APIs
   - Verify: Each API shows description, pricing, endpoint

2. **Test API Endpoint**
   - Click "Try it" on Chat Completions API
   - Expected: Opens test interface
   - Verify: Can make test API call

3. **API Documentation**
   - Click "Docs" on any API
   - Expected: Documentation page opens
   - Verify: Includes examples, parameters, responses

**Real-life Test Scenarios**:
- ✅ Browse available AI capabilities
- ✅ Test API before integration
- ✅ Review pricing for budget planning
- ✅ Get integration examples

## Automated Testing

### Run Test Script
```bash
# Make sure Next.js dev server is running
npm run dev

# In another terminal, run test script
npx tsx scripts/test-ollama-integration.ts
```

### Test Script Coverage
- ✅ Ollama availability check
- ✅ Model listing
- ✅ Simple chat completion
- ✅ Code generation
- ✅ Creative writing
- ✅ Email generation
- ✅ Technical explanations
- ✅ Multi-turn conversations
- ✅ Generate API endpoint
- ✅ Error handling

## Performance Testing

### Response Time Benchmarks
- Simple queries: < 3 seconds
- Code generation: < 5 seconds
- Complex explanations: < 8 seconds
- Multi-turn conversations: < 4 seconds per turn

### Load Testing
```bash
# Test concurrent requests
for i in {1..10}; do
  curl -X POST http://localhost:3000/api/ollama/chat \
    -H "Content-Type: application/json" \
    -d '{"model":"llama3.2","messages":[{"role":"user","content":"Hello"}],"stream":false}' &
done
wait
```

## Error Scenarios

### 1. Ollama Not Running
- Expected: Error message displayed
- Fallback: Mock responses shown
- User Action: Start Ollama service

### 2. Model Not Available
- Expected: Error message with available models
- Fallback: Use default model if available
- User Action: Pull required model

### 3. Network Issues
- Expected: Connection timeout error
- Fallback: Graceful error message
- User Action: Check network/Ollama connection

### 4. Invalid API Request
- Expected: Validation error
- Fallback: Request rejected with error message
- User Action: Fix request format

## Real-Life Use Cases

### Use Case 1: Content Creator
1. Navigate to Text Generator
2. Generate blog post outline
3. Expand each section with detailed content
4. Refine tone and style
5. Export final content

### Use Case 2: Developer
1. Navigate to Code Assistant
2. Generate API endpoint code
3. Explain complex algorithm
4. Debug production issue
5. Optimize slow function

### Use Case 3: Business Professional
1. Navigate to Text Generator
2. Draft professional email
3. Generate meeting agenda
4. Create presentation outline
5. Write project proposal

### Use Case 4: Student
1. Navigate to Text Generator
2. Get explanation of complex topic
3. Generate study notes
4. Create essay outline
5. Get code examples for assignment

## Monitoring & Debugging

### Check Ollama Status
```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Check model details
ollama list

# Check Ollama logs
# Windows: Check Event Viewer
# Mac/Linux: journalctl -u ollama
```

### Check Next.js API Routes
- Monitor browser console for errors
- Check Network tab for API calls
- Review server logs for backend errors

### Common Issues & Solutions

1. **"Ollama not available"**
   - Solution: Start Ollama with `ollama serve`
   - Verify: `curl http://localhost:11434/api/tags`

2. **"Model not found"**
   - Solution: Pull model with `ollama pull llama3.2`
   - Verify: `ollama list`

3. **Slow responses**
   - Solution: Use smaller model or upgrade hardware
   - Check: Model size vs available RAM

4. **CORS errors**
   - Solution: Use Next.js API routes (already implemented)
   - Verify: API calls go through `/api/ollama/*`

## Success Criteria

✅ All features work with real Ollama models
✅ Response times are acceptable (< 10s)
✅ Error handling is graceful
✅ User experience is smooth
✅ Credits are properly deducted
✅ API keys work correctly
✅ Multi-turn conversations maintain context
✅ Code generation produces valid code
✅ All test cases pass

## Next Steps

1. ✅ Ollama integration complete
2. ✅ Text Generator connected
3. ✅ Code Assistant connected
4. ⏳ Add streaming support for faster responses
5. ⏳ Add model selection UI
6. ⏳ Add response caching
7. ⏳ Add usage analytics
8. ⏳ Add rate limiting
9. ⏳ Add response history
10. ⏳ Add export functionality

## Notes

- All features use local Ollama models (no external API costs)
- Responses are generated in real-time
- Model quality depends on which model is used
- For best results, use llama3.2 or llama3
- Code-specific tasks work better with codellama model




















