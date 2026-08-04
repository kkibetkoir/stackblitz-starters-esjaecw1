/**
 * Test endpoint functionality for API documentation
 */

// Global state for tracking test requests
const testState = {};

/**
 * Test an endpoint from the documentation
 */
async function testEndpoint(button) {
  const tester = button.closest('.endpoint-tester');
  const endpoint = tester.dataset.endpoint;
  const method = tester.dataset.method || 'POST';
  const responseBody = tester.querySelector('.response-body code');
  const responseContainer = tester.querySelector('.tester-response');

  // Get form data
  const inputs = tester.querySelectorAll('.test-input');
  const data = {};

  inputs.forEach((input) => {
    const field = input.dataset.field;
    const value = input.value;

    if (field) {
      // Handle nested fields
      if (field.includes('.')) {
        const parts = field.split('.');
        let current = data;
        for (let i = 0; i < parts.length - 1; i++) {
          if (!current[parts[i]]) current[parts[i]] = {};
          current = current[parts[i]];
        }
        current[parts[parts.length - 1]] = value;
      } else {
        data[field] = value;
      }
    }
  });

  // Show loading state
  const originalText = button.innerHTML;
  button.innerHTML = '<span class="spinner"></span> Processing...';
  button.disabled = true;

  try {
    const apiBaseUrl =
      document.querySelector('meta[name="api-base-url"]')?.content || '';
    const url = `${apiBaseUrl}${endpoint}`;

    const options = {
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (method !== 'GET') {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);
    const result = await response.json();

    // Display response
    const formattedResponse = JSON.stringify(result, null, 2);
    responseBody.textContent = formattedResponse;
    responseContainer.style.display = 'block';

    // Auto-scroll to response
    responseContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (error) {
    const errorResponse = {
      success: false,
      message: 'Request failed',
      error: error.message,
    };
    responseBody.textContent = JSON.stringify(errorResponse, null, 2);
    responseContainer.style.display = 'block';
  } finally {
    // Restore button
    button.innerHTML = originalText;
    button.disabled = false;
  }
}

/**
 * Clear the response display
 */
function clearResponse(button) {
  const responseContainer = button.closest('.tester-response');
  const responseBody = responseContainer.querySelector('.response-body code');
  responseBody.textContent = '';
}

/**
 * Copy code to clipboard
 */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const codeBlock = btn.closest('.code-example')?.querySelector('code');
      if (codeBlock) {
        try {
          await navigator.clipboard.writeText(codeBlock.textContent);
          btn.textContent = '✅ Copied!';
          setTimeout(() => {
            btn.textContent = '📋 Copy';
          }, 2000);
        } catch (err) {
          console.error('Failed to copy:', err);
        }
      }
    });
  });
});

// Make functions globally available
window.testEndpoint = testEndpoint;
window.clearResponse = clearResponse;
