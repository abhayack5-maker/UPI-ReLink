from verification_checker import evaluate_verification

# Test 1: All checks pass
result1 = evaluate_verification(True, True, True)
print("TEST 1:", result1)

# Test 2: Provider verification fails
result2 = evaluate_verification(True, False, True)
print("TEST 2:", result2)

# Test 3: Verification is incomplete
result3 = evaluate_verification(True, None, True)
print("TEST 3:", result3)