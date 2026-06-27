document.addEventListener('DOMContentLoaded', () => {
    // 1. Dynamic Component Loading
    loadComponents();

    // 2. Initialize toast container if not exists
    createToastContainer();

    // 3. Setup event delegation for interactive elements
    setupEventDelegation();
});

// Load navbar and footer dynamically
function loadComponents() {
    const navbarPlaceholder = document.getElementById('navbar-placeholder');
    const footerPlaceholder = document.getElementById('footer-placeholder');

    if (navbarPlaceholder) {
        fetch('components/navbar.html')
            .then(response => {
                if (!response.ok) throw new Error('Navbar fetch failed');
                return response.text();
            })
            .then(html => {
                navbarPlaceholder.innerHTML = html;
                highlightActiveLink();
                updateNavBadges();
            })
            .catch(err => {
                console.warn('Navbar failed to load dynamically. Rendering fallback brand header.', err);
                renderFallbackNavbar(navbarPlaceholder);
            });
    }

    if (footerPlaceholder) {
        fetch('components/footer.html')
            .then(response => {
                if (!response.ok) throw new Error('Footer fetch failed');
                return response.text();
            })
            .then(html => {
                footerPlaceholder.innerHTML = html;
            })
            .catch(err => {
                console.warn('Footer failed to load dynamically.', err);
                renderFallbackFooter(footerPlaceholder);
            });
    }
}

// Highlight the active link in the navigation
function highlightActiveLink() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.navbar-custom .nav-link');
    
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Update badges in the navigation menu (mock data)
function updateNavBadges() {
    // Retrieve wishlist count from localStorage (mock) or set default
    let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [1, 2];
    const wishlistBadge = document.querySelector('.wishlist-badge');
    if (wishlistBadge) {
        wishlistBadge.textContent = wishlist.length;
        wishlistBadge.style.display = wishlist.length > 0 ? 'inline-block' : 'none';
    }

    let myProducts = JSON.parse(localStorage.getItem('myProducts')) || [1, 2, 3];
    const myProductsBadge = document.querySelector('.my-products-badge');
    if (myProductsBadge) {
        myProductsBadge.textContent = myProducts.length;
        myProductsBadge.style.display = myProducts.length > 0 ? 'inline-block' : 'none';
    }

    // Orders badge
    let activeOrdersCount = localStorage.getItem('activeOrdersCount') !== null ? parseInt(localStorage.getItem('activeOrdersCount')) : 1;
    const ordersBadge = document.querySelector('.orders-badge');
    if (ordersBadge) {
        ordersBadge.textContent = activeOrdersCount;
        ordersBadge.style.display = activeOrdersCount > 0 ? 'inline-block' : 'none';
    }

    // Messages badge
    let unreadMessagesCount = localStorage.getItem('unreadMessagesCount') !== null ? parseInt(localStorage.getItem('unreadMessagesCount')) : 3;
    const messagesBadge = document.querySelector('.messages-badge');
    if (messagesBadge) {
        messagesBadge.textContent = unreadMessagesCount;
        messagesBadge.style.display = unreadMessagesCount > 0 ? 'inline-block' : 'none';
    }
}

// Event Delegation for Interactive UI Components
function setupEventDelegation() {
    // Wishlist overlays
    document.addEventListener('click', (e) => {
        const wishlistBtn = e.target.closest('.wishlist-btn-overlay');
        if (wishlistBtn) {
            e.preventDefault();
            e.stopPropagation();
            
            const productId = wishlistBtn.dataset.productId || '1';
            let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [1, 2];
            
            if (wishlistBtn.classList.contains('active')) {
                wishlistBtn.classList.remove('active');
                const heartIcon = wishlistBtn.querySelector('i');
                if (heartIcon) {
                    heartIcon.className = 'bi bi-heart';
                }
                wishlist = wishlist.filter(id => id != productId);
                showToast('Removed from Wishlist', 'The item has been removed from your saved items.');
            } else {
                wishlistBtn.classList.add('active');
                const heartIcon = wishlistBtn.querySelector('i');
                if (heartIcon) {
                    heartIcon.className = 'bi bi-heart-fill';
                }
                if (!wishlist.includes(productId)) {
                    wishlist.push(productId);
                }
                showToast('Added to Wishlist', 'The item has been saved to your Wishlist!', 'success');
            }
            
            localStorage.setItem('wishlist', JSON.stringify(wishlist));
            updateNavBadges();
        }
    });

    // Price range slider live update
    const priceRange = document.getElementById('priceRange');
    const priceValue = document.getElementById('priceValue');
    if (priceRange && priceValue) {
        priceRange.addEventListener('input', (e) => {
            priceValue.textContent = `₹${parseInt(e.target.value).toLocaleString('en-IN')}`;
        });
    }

    // Image Upload Preview for add-product.html
    const imageUploadInput = document.getElementById('productImage');
    const imagePreviewContainer = document.getElementById('imagePreviewContainer');
    const imagePreview = document.getElementById('imagePreview');
    if (imageUploadInput && imagePreviewContainer && imagePreview) {
        imageUploadInput.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    imagePreview.setAttribute('src', e.target.result);
                    imagePreviewContainer.classList.remove('d-none');
                }
                reader.readAsDataURL(file);
            } else {
                imagePreviewContainer.classList.add('d-none');
            }
        });
    }
}

// Toast Notification System
function createToastContainer() {
    let container = document.querySelector('.toast-container-custom');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container-custom';
        document.body.appendChild(container);
    }
}

function showToast(title, message, type = 'info') {
    const container = document.querySelector('.toast-container-custom');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast-custom p-3 mb-2 show';
    
    let iconClass = 'bi-info-circle-fill text-primary';
    if (type === 'success') iconClass = 'bi-check-circle-fill text-success';
    if (type === 'danger') iconClass = 'bi-exclamation-triangle-fill text-danger';

    toast.innerHTML = `
        <div class="d-flex align-items-start">
            <i class="bi ${iconClass} fs-5 me-2 mt-0.5"></i>
            <div class="flex-grow-1">
                <h6 class="mb-0 fw-bold">${title}</h6>
                <small class="text-muted">${message}</small>
            </div>
            <button type="button" class="btn-close btn-close-white ms-2" onclick="this.parentElement.parentElement.remove()"></button>
        </div>
    `;

    container.appendChild(toast);

    // Auto-remove toast after 4 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Fallback Renderers for offline/direct file rendering
function renderFallbackNavbar(container) {
    container.innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-dark navbar-custom py-3">
      <div class="container">
        <a class="navbar-brand" href="index.html">
          <i class="bi bi-arrow-repeat"></i> SecondHand
        </a>
        <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarText" aria-controls="navbarText" aria-expanded="false" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarText">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item"><a class="nav-link" href="index.html">Home</a></li>
            <li class="nav-item"><a class="nav-link" href="marketplace.html">Marketplace</a></li>
            <li class="nav-item"><a class="nav-link" href="add-product.html">Sell Item</a></li>
          </ul>
          <div class="d-flex align-items-center gap-3">
            <a href="login.html" class="btn btn-outline-glass btn-sm px-3 rounded-pill">Login</a>
            <a href="register.html" class="btn btn-gradient btn-sm px-3 rounded-pill">Register</a>
          </div>
        </div>
      </div>
    </nav>`;
    highlightActiveLink();
}

function renderFallbackFooter(container) {
    container.innerHTML = `
    <footer class="text-muted py-4">
      <div class="container text-center">
        <p class="mb-1">&copy; 2026 SecondHand. Student Buy & Sell Platform.</p>
      </div>
    </footer>`;
}

// Utility Mock functions called inline in components/forms
function handleContactSeller() {
    showToast('Inquiry Sent', 'A message notification was dispatched to the seller. They will get back to you via student portal shortly.', 'success');
}

function handlePostProduct(e) {
    e.preventDefault();
    showToast('Listing Posted!', 'Your item is now live on the SecondHand marketplace.', 'success');
    setTimeout(() => {
        window.location.href = 'my-products.html';
    }, 1500);
}

function toggleProductStatus(button) {
    const textSpan = button.previousElementSibling;
    if (textSpan.classList.contains('bg-success')) {
        textSpan.classList.remove('bg-success');
        textSpan.classList.add('bg-secondary');
        textSpan.textContent = 'Sold';
        button.textContent = 'Mark Available';
        showToast('Status Updated', 'Listing marked as Sold.', 'info');
    } else {
        textSpan.classList.remove('bg-secondary');
        textSpan.classList.add('bg-success');
        textSpan.textContent = 'Available';
        button.textContent = 'Mark Sold';
        showToast('Status Updated', 'Listing marked as Available.', 'success');
    }
}

function deleteProductRow(button) {
    if (confirm('Are you sure you want to delete this listing?')) {
        const row = button.closest('tr') || button.closest('.col-12');
        row.style.transition = 'all 0.4s ease';
        row.style.opacity = '0';
        row.style.transform = 'scale(0.9)';
        setTimeout(() => {
            row.remove();
            showToast('Listing Deleted', 'The product listing was removed successfully.', 'danger');
            updateNavBadges();
        }, 400);
    }
}

function handleProfileUpdate(e) {
    e.preventDefault();
    showToast('Profile Saved', 'Your student details have been updated successfully.', 'success');
    const modalEl = document.getElementById('editProfileModal');
    if (modalEl) {
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
    }
}

// 4. UPI Payment Checkout Handler
function handleUPIPayment(e) {
    e.preventDefault();
    const submitBtn = document.getElementById('submitPaymentBtn');
    const userUpi = document.getElementById('userUpiAddress').value;

    if (!userUpi) return;

    // Show loading state in checkout modal
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Verifying UPI VPA...`;

    setTimeout(() => {
        submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Processing payment (₹1,200)...`;
        
        setTimeout(() => {
            // Hide modal
            const modalEl = document.getElementById('upiPaymentModal');
            if (modalEl) {
                const modal = bootstrap.Modal.getInstance(modalEl);
                if (modal) modal.hide();
            }

            // Increment order count
            let activeOrdersCount = localStorage.getItem('activeOrdersCount') !== null ? parseInt(localStorage.getItem('activeOrdersCount')) : 1;
            localStorage.setItem('activeOrdersCount', activeOrdersCount + 1);
            
            // Show toast and redirect
            showToast('Payment Successful', 'Transaction of ₹1,200 received by Admin portal (escrowed). Redirecting to meetup tracker...', 'success');
            
            setTimeout(() => {
                window.location.href = 'orders.html';
            }, 2000);
        }, 1500);
    }, 1200);
}

// 5. Chat Interaction Handler
function handleSendMessage(e) {
    e.preventDefault();
    const input = document.getElementById('chatInput');
    const log = document.getElementById('chatMessagesLog');
    if (!input || !log || !input.value.trim()) return;

    const messageText = input.value.trim();
    input.value = '';

    // Append User Sent Message Bubble
    appendChatBubble('sent', messageText);

    // Scroll log to bottom
    log.scrollTop = log.scrollHeight;

    // Decrement notification badge count since chat read
    localStorage.setItem('unreadMessagesCount', 0);
    updateNavBadges();

    // Show typing indicator after 500ms
    setTimeout(() => {
        showTypingIndicator(true);
        
        // Append reply bubble after 1.5 seconds
        setTimeout(() => {
            showTypingIndicator(false);
            const answers = [
                "Hey! Yes, that works for me. Let's meet at the Central Library lobby.",
                "Sure, ₹1,000 works. Let's schedule the handover tomorrow around 2 PM near the canteen.",
                "Got the payment escrow notification. I am free to meet now outside BH-3 hostel, are you on campus?",
                "Sounds good. Please bring the change, or we can use UPI checkout. See you soon!"
            ];
            const randomReply = answers[Math.floor(Math.random() * answers.length)];
            appendChatBubble('received', randomReply);
            log.scrollTop = log.scrollHeight;
        }, 1200);
    }, 500);
}

function appendChatBubble(direction, text) {
    const log = document.getElementById('chatMessagesLog');
    if (!log) return;

    const row = document.createElement('div');
    row.className = `chat-message-row ${direction} animated-fade-in`;
    row.innerHTML = `
        <div class="chat-message-bubble">
            ${text}
            <div class="text-muted-dark" style="font-size:0.65rem; text-align:right; margin-top:0.25rem;">
                ${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </div>
        </div>
    `;
    log.appendChild(row);
}

function showTypingIndicator(show) {
    const log = document.getElementById('chatMessagesLog');
    if (!log) return;

    let indicator = document.getElementById('typingIndicatorRow');
    if (show) {
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'typingIndicatorRow';
            indicator.className = 'chat-message-row received animated-fade-in';
            indicator.innerHTML = `
                <div class="chat-message-bubble" style="padding: 0.6rem 1rem;">
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                </div>
            `;
            log.appendChild(indicator);
        }
        log.scrollTop = log.scrollHeight;
    } else {
        if (indicator) {
            indicator.remove();
        }
    }
}

// 6. Active contact selector
function selectActiveChat(item, name, dept, image, itemTitle, price) {
    // Toggle active class on list
    document.querySelectorAll('.chat-contact-item').forEach(el => el.classList.remove('active'));
    item.classList.add('active');

    // Update Chat Header details
    document.getElementById('activeChatName').textContent = name;
    document.getElementById('activeChatDept').textContent = dept;
    document.getElementById('activeChatImage').src = image;
    document.getElementById('activeChatListingTitle').textContent = itemTitle;
    document.getElementById('activeChatListingPrice').textContent = price;

    // Flush log and show default messages
    const log = document.getElementById('chatMessagesLog');
    if (!log) return;
    
    log.innerHTML = `
        <div class="text-center text-muted-dark small my-3">
            Beginning of conversation with ${name} regarding ${itemTitle}
        </div>
        <div class="chat-message-row received">
            <div class="chat-message-bubble">
                Hi! Is this item still available? I can meet you on campus.
                <div class="text-muted-dark" style="font-size:0.65rem; text-align:right; margin-top:0.25rem;">10:15 AM</div>
            </div>
        </div>
        <div class="chat-message-row sent">
            <div class="chat-message-bubble">
                Yes, it is available. I'm currently at the student center if you want to meet up today.
                <div class="text-muted-dark" style="font-size:0.65rem; text-align:right; margin-top:0.25rem;">10:22 AM</div>
            </div>
        </div>
    `;
    log.scrollTop = log.scrollHeight;
}
