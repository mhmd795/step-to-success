// Global variables
let allProducts = [];
let currentProducts = [];
let selectedCategory = 'all';

// Initialize based on current page
document.addEventListener('DOMContentLoaded', function() {
    const currentPage = getCurrentPage();
    
    if (currentPage === 'products') {
        loadProducts();
    } else if (currentPage === 'product-details') {
        loadProductDetails();
    } else if (currentPage === 'home') {
        initializeHomePage();
    }
    
    // Add entrance animations
    setTimeout(() => {
        const header = document.querySelector('header');
        if (header) {
            header.style.transform = 'translateY(0)';
        }
    }, 100);

    // Newsletter form functionality
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('.newsletter-input').value;
            if (email) {
                alert('Thank you for subscribing! We\'ll keep you updated with our latest offers.');
                this.querySelector('.newsletter-input').value = '';
            }
        });
    }

    // Add scroll effect to header
    window.addEventListener('scroll', function() {
        const header = document.querySelector('header');
        if (header) {
            if (window.scrollY > 100) {
                header.style.background = 'rgba(255, 255, 255, 0.98)';
            } else {
                header.style.background = 'rgba(255, 255, 255, 0.95)';
            }
        }
    });
});

// Get current page name
function getCurrentPage() {
    const path = window.location.pathname;
    const page = path.split('/').pop() || 'index.html';
    
    if (page === 'index.html' || page === '') {
        return 'home';
    } else if (page === 'products.html') {
        return 'products';
    } else if (page === 'product-details.html') {
        return 'product-details';
    }
    
    return 'home';
}

// Initialize home page
function initializeHomePage() {
    // Animate stats numbers
    animateStats();
}

// Load products from API
async function loadProducts() {
    try {
        const loadingEl = document.getElementById('loading');
        const errorEl = document.getElementById('error');
        
        if (loadingEl) loadingEl.style.display = 'block';
        if (errorEl) errorEl.style.display = 'none';
        
        const response = await fetch('https://fakestoreapi.com/products');
        if (!response.ok) {
            throw new Error('Failed to load products');
        }
        
        allProducts = await response.json();
        currentProducts = allProducts;
        
        if (loadingEl) loadingEl.style.display = 'none';
        
        createCategoryButtons();
        displayProducts(allProducts);
        
    } catch (error) {
        console.error('Error loading products:', error);
        const loadingEl = document.getElementById('loading');
        const errorEl = document.getElementById('error');
        
        if (loadingEl) loadingEl.style.display = 'none';
        if (errorEl) errorEl.style.display = 'block';
    }
}

// Create category filter buttons
function createCategoryButtons() {
    const categories = ['all', ...new Set(allProducts.map(product => product.category))];
    const categoriesContainer = document.getElementById('categories');
    
    if (!categoriesContainer) return;
    
    categoriesContainer.innerHTML = '';
    
    const categoryNames = {
        'all': 'All Products',
        'electronics': 'Electronics',
        'jewelery': 'Jewelry',
        'men\'s clothing': 'Men\'s Clothing',
        'women\'s clothing': 'Women\'s Clothing'
    };
    
    categories.forEach(category => {
        const button = document.createElement('button');
        button.className = `category-btn ${category === selectedCategory ? 'active' : ''}`;
        button.textContent = categoryNames[category] || category;
        button.onclick = () => filterByCategory(category, button);
        categoriesContainer.appendChild(button);
    });
    
    categoriesContainer.style.display = 'flex';
}

// Filter products by category
function filterByCategory(category, buttonElement) {
    selectedCategory = category;
    
    // Update active button
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    buttonElement.classList.add('active');
    
    // Filter products
    if (category === 'all') {
        currentProducts = allProducts;
    } else {
        currentProducts = allProducts.filter(product => product.category === category);
    }
    
    displayProducts(currentProducts);
}

// Display products
function displayProducts(products) {
    const productsGrid = document.getElementById('products-grid');
    if (!productsGrid) return;
    
    productsGrid.innerHTML = '';
    
    products.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// Create product card
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.onclick = () => navigateToProductDetails(product.id);
    
    const stars = '★'.repeat(Math.floor(product.rating.rate)) + '☆'.repeat(5 - Math.floor(product.rating.rate));
    
    card.innerHTML = `
        <img src="${product.image}" alt="${product.title}" class="product-image">
        <div class="product-info">
            <div class="product-category">${product.category}</div>
            <h3 class="product-title">${product.title}</h3>
            <div class="product-price">$${product.price}</div>
            <div class="product-rating">
                <span class="stars">${stars}</span>
                <span>(${product.rating.count})</span>
            </div>
        </div>
    `;
    
    return card;
}

// Navigate to product details page
function navigateToProductDetails(productId) {
    // Store product ID in session storage for the details page
    if (typeof(Storage) !== "undefined") {
        sessionStorage.setItem('selectedProductId', productId);
    }
    // Navigate to product details page
    window.location.href = `product-details.html?id=${productId}`;
}

// Load product details
async function loadProductDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id') || (typeof(Storage) !== "undefined" ? sessionStorage.getItem('selectedProductId') : null);
    
    if (!productId) {
        document.getElementById('product-details-content').innerHTML = `
            <div class="error">
                <p>Product not found. Please return to products page.</p>
            </div>
        `;
        return;
    }
    
    try {
        const response = await fetch(`https://fakestoreapi.com/products/${productId}`);
        if (!response.ok) {
            throw new Error('Product not found');
        }
        
        const product = await response.json();
        displayProductDetails(product);
        
    } catch (error) {
        console.error('Error loading product details:', error);
        document.getElementById('product-details-content').innerHTML = `
            <div class="error">
                <p>Error loading product details. Please try again.</p>
            </div>
        `;
    }
}

// Display product details
function displayProductDetails(product) {
    const detailsContent = document.getElementById('product-details-content');
    const stars = '★'.repeat(Math.floor(product.rating.rate)) + '☆'.repeat(5 - Math.floor(product.rating.rate));
    
    detailsContent.innerHTML = `
        <div class="product-details-grid">
            <div>
                <img src="${product.image}" alt="${product.title}" class="product-details-image">
            </div>
            <div class="product-details-info">
                <h2>${product.title}</h2>
                <div class="product-details-category">${product.category}</div>
                <div class="product-details-price">$${product.price}</div>
                <div class="product-details-rating">
                    <span class="stars">${stars}</span>
                    <span>${product.rating.rate}/5 (${product.rating.count} reviews)</span>
                </div>
                <div class="product-details-description">
                    <strong>Product Description:</strong><br>
                    ${product.description}
                </div>
            </div>
        </div>
    `;
}

// Animate statistics numbers
function animateStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length === 0) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const text = target.textContent;
                const number = parseInt(text.replace(/\D/g, ''));
                const suffix = text.replace(/\d/g, '');
                
                if (number) {
                    animateNumber(target, 0, number, suffix, 2000);
                }
                observer.unobserve(target);
            }
        });
    });

    statNumbers.forEach(stat => observer.observe(stat));
}

function animateNumber(element, start, end, suffix, duration) {
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current) + suffix;
    }, 16);
}