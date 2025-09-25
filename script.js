document.addEventListener('DOMContentLoaded', () => {
  const generateBtn = document.getElementById('generate-btn');
  const scanBtn = document.getElementById('scan-btn');
  const qrCodeContainer = document.getElementById('qr-code-container');
  const messageArea = document.getElementById('message-area');
  const historyBody = document.getElementById('history-body');

  let qrcode = null;
  let currentPayload = null;
  let transactionHistory = [];

  // Generates a unique transaction ID
  const generateUTID = () => {
    return 'UTID-' + crypto.randomUUID().split('-')[0].toUpperCase();
  };

  // Simulates a digital signature using a simple hash of the data
  const createDigitalSignature = (data) => {
    const hash = btoa(JSON.stringify(data));
    return 'SIG-' + hash.substring(0, 32);
  };

  // Renders the transaction history table
  const renderHistory = () => {
    if (transactionHistory.length === 0) {
      historyBody.innerHTML = '<tr><td colspan="3" class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">No transactions yet.</td></tr>';
      return;
    }

    historyBody.innerHTML = transactionHistory.map(tx => {
      const statusColor = tx.status === 'completed' ? 'text-green-500' : 'text-gray-500';
      return `
        <tr>
          <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${tx.utid}</td>
          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">$${tx.amount}</td>
          <td class="px-6 py-4 whitespace-nowrap text-sm ${statusColor} font-bold">${tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}</td>
        </tr>
      `;
    }).join('');
  };

  // Display a user message
  const showMessage = (message, type = 'info') => {
    let colorClass = '';
    switch (type) {
      case 'success':
        colorClass = 'text-green-500';
        break;
      case 'error':
        colorClass = 'text-red-500';
        break;
      default:
        colorClass = 'text-gray-500';
    }
    messageArea.innerHTML = `<p class="font-medium ${colorClass}">${message}</p>`;
  };

  generateBtn.addEventListener('click', () => {
    const recipientId = document.getElementById('recipient-id').value.trim();
    const amount = parseFloat(document.getElementById('amount').value);

    if (!recipientId || isNaN(amount) || amount <= 0) {
      showMessage('Please enter a valid recipient ID and amount.', 'error');
      return;
    }

    // Show loading state
    qrCodeContainer.innerHTML = '<div class="loader m-8"></div>';
    scanBtn.classList.add('hidden');
    showMessage('Generating QR code...');

    // Simulate API call delay
    setTimeout(() => {
      const payload = {
        utid: generateUTID(),
        amount: amount.toFixed(2),
        recipientId: recipientId,
        timestamp: new Date().toISOString(),
        status: 'pending'
      };

      // Add a digital signature
      payload.signature = createDigitalSignature(payload);
      currentPayload = JSON.stringify(payload);

      // Generate QR code
      qrCodeContainer.innerHTML = '';
      if (qrcode) {
        qrcode.clear();
      }
      qrcode = new QRCode(qrCodeContainer, {
        text: currentPayload,
        width: 200,
        height: 200,
        colorDark: "#4A90E2",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
      });

      scanBtn.classList.remove('hidden');
      showMessage('QR code generated successfully.', 'success');
    }, 1500);
  });

  scanBtn.addEventListener('click', () => {
    if (!currentPayload) return;

    try {
      const decodedPayload = JSON.parse(currentPayload);

      const isValidSignature = decodedPayload.signature.startsWith('SIG-');

      if (isValidSignature) {
        showMessage('Transaction verified successfully!', 'success');
        decodedPayload.status = 'completed';
        transactionHistory.unshift(decodedPayload);
        renderHistory();
      } else {
        showMessage('Verification failed. Invalid signature.', 'error');
        decodedPayload.status = 'failed';
        transactionHistory.unshift(decodedPayload);
        renderHistory();
      }

      // Reset
      currentPayload = null;
      scanBtn.classList.add('hidden');
      qrCodeContainer.innerHTML = '';
    } catch (e) {
      showMessage('Error: Could not decode QR code data.', 'error');
    }
  });
});
