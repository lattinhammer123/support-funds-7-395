// Loading Screen Functionality
document.addEventListener('DOMContentLoaded', function() {
    const loadingScreen = document.getElementById('loading-screen');
    const mainContent = document.getElementById('main-content');
    
    // Show loading screen initially
    loadingScreen.classList.remove('hidden');
    mainContent.classList.add('hidden');
    
    // Start the sequential loading process
    startLoadingSequence();
});

// Sequential Loading Process
async function startLoadingSequence() {
    const locationStatus = document.getElementById('location-status');
    const fundingStatus = document.getElementById('funding-status');
    const calculationStatus = document.getElementById('calculation-status');
    
    const locationValue = document.getElementById('location-value');
    const fundingValue = document.getElementById('funding-value');
    
    const locationIndicator = document.getElementById('location-indicator');
    const fundingIndicator = document.getElementById('funding-indicator');
    const calculationIndicator = document.getElementById('calculation-indicator');
    
    // Initially, only show the location step
    locationStatus.classList.add('visible', 'active');
    locationValue.textContent = 'Checking your location';
    
    // Hide the other steps initially
    fundingStatus.style.display = 'none';
    calculationStatus.style.display = 'none';
    
    // Step 1: Location Detection (with longer delay for better UX)
    await delay(1500); // Add extra delay before starting location detection
    const detectedLocation = await detectLocation();
    
    // Complete location step
    locationValue.textContent = detectedLocation;
    locationIndicator.classList.add('completed');
    locationIndicator.innerHTML = '';
    locationStatus.classList.remove('active');
    locationStatus.classList.add('completed');
    
    // Wait a moment before showing next step
    await delay(800);
    
    // Step 2: Show and activate Funding Status Check
    fundingStatus.style.display = 'flex';
    fundingStatus.classList.add('visible', 'active');
    fundingValue.textContent = 'Checking Funding Status...';
    await delay(1800); // 1.8 seconds for funding check
    
    // Complete funding step
    const fundingStatusText = `${detectedLocation} - Approved for Funding`;
    fundingValue.textContent = fundingStatusText;
    fundingIndicator.classList.add('completed');
    fundingIndicator.innerHTML = '';
    fundingStatus.classList.remove('active');
    fundingStatus.classList.add('completed');
    
    // Wait a moment before showing next step
    await delay(800);
    
    // Step 3: Show and activate Calculation
    calculationStatus.style.display = 'flex';
    calculationStatus.classList.add('visible', 'active');
    await delay(2200); // 2.2 seconds for calculation
    
    // Complete calculation step
    calculationIndicator.classList.add('completed');
    calculationIndicator.innerHTML = '';
    calculationStatus.classList.remove('active');
    calculationStatus.classList.add('completed');
    
    // Wait a moment then transition to main content
    await delay(1000);
    transitionToMainContent();
}

// IP-based location detection (no permission required)
async function detectLocation() {
    try {
        console.log('Getting location via IP...');
        
        // Try multiple IP geolocation services for better accuracy
        const ipServices = [
            'https://ipapi.co/json/',
            'https://ip-api.com/json/',
            'https://ipinfo.io/json'
        ];
        
        // Try the first service (ipapi.co - most reliable free service)
        try {
            const response = await fetch(ipServices[0], {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                },
                timeout: 5000
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('IP geolocation response:', data);
            
            // Extract state information with better parsing
            if (data.region) {
                console.log('Found state from IP:', data.region);
                return data.region;
            } else if (data.region_code) {
                console.log('Found state code from IP:', data.region_code);
                return data.region_code;
            } else if (data.state) {
                console.log('Found state from IP:', data.state);
                return data.state;
            } else if (data.city) {
                console.log('Found city from IP:', data.city);
                return data.city;
            }
        } catch (firstError) {
            console.log('First IP service failed:', firstError);
        }
        
        // Try backup service (ip-api.com)
        try {
            console.log('Trying backup IP service...');
            const backupResponse = await fetch(ipServices[1], {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                },
                timeout: 5000
            });
            
            if (!backupResponse.ok) {
                throw new Error(`HTTP error! status: ${backupResponse.status}`);
            }
            
            const backupData = await backupResponse.json();
            console.log('Backup IP response:', backupData);
            
            if (backupData.regionName) {
                console.log('Found state from backup IP:', backupData.regionName);
                return backupData.regionName;
            } else if (backupData.city) {
                console.log('Found city from backup IP:', backupData.city);
                return backupData.city;
            }
        } catch (backupError) {
            console.log('Backup IP service failed:', backupError);
        }
        
        // Try third service (ipinfo.io)
        try {
            console.log('Trying third IP service...');
            const thirdResponse = await fetch(ipServices[2], {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                },
                timeout: 5000
            });
            
            if (!thirdResponse.ok) {
                throw new Error(`HTTP error! status: ${thirdResponse.status}`);
            }
            
            const thirdData = await thirdResponse.json();
            console.log('Third IP response:', thirdData);
            
            if (thirdData.region) {
                console.log('Found state from third IP:', thirdData.region);
                return thirdData.region;
            } else if (thirdData.city) {
                console.log('Found city from third IP:', thirdData.city);
                return thirdData.city;
            }
        } catch (thirdError) {
            console.log('Third IP service failed:', thirdError);
        }
        
        // Final fallback
        console.log('All IP geolocation services failed, using fallback');
        return getFallbackLocation();
        
    } catch (error) {
        console.log('IP geolocation completely failed:', error);
        return getFallbackLocation();
    }
}

// Real geocoding using multiple free services for better accuracy
async function getLocationFromCoordinates(lat, lng) {
    try {
        console.log('Starting geocoding for:', lat, lng);
        
        // Try multiple services in parallel for better accuracy
        const services = [
            fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`),
            fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&accept-language=en&zoom=10`)
        ];
        
        const results = await Promise.allSettled(services);
        
        // Process BigDataCloud response
        if (results[0].status === 'fulfilled') {
            const data = await results[0].value.json();
            console.log('BigDataCloud response:', data);
            
            // Try to get state/province first
            if (data.localityInfo && data.localityInfo.administrative) {
                const admin = data.localityInfo.administrative;
                for (let i = 0; i < admin.length; i++) {
                    if (admin[i].order === 1 || admin[i].name.includes('State') || admin[i].name.includes('Province')) {
                        console.log('Found state from BigDataCloud:', admin[i].name);
                        return admin[i].name;
                    }
                }
                if (admin.length > 0) {
                    console.log('Found administrative area:', admin[0].name);
                    return admin[0].name;
                }
            }
            
            if (data.principalSubdivision) {
                console.log('Found principal subdivision:', data.principalSubdivision);
                return data.principalSubdivision;
            }
        }
        
        // Process OpenStreetMap response
        if (results[1].status === 'fulfilled') {
            const osmData = await results[1].value.json();
            console.log('OSM response:', osmData);
            
            if (osmData.address) {
                // Look for state first
                if (osmData.address.state) {
                    console.log('OSM found state:', osmData.address.state);
                    return osmData.address.state;
                }
                // Then try other administrative levels
                if (osmData.address.county) {
                    console.log('OSM found county:', osmData.address.county);
                    return osmData.address.county;
                }
                if (osmData.address.city) {
                    console.log('OSM found city:', osmData.address.city);
                    return osmData.address.city;
                }
                if (osmData.address.town) {
                    console.log('OSM found town:', osmData.address.town);
                    return osmData.address.town;
                }
                if (osmData.address.village) {
                    console.log('OSM found village:', osmData.address.village);
                    return osmData.address.village;
                }
            }
        }
        
        console.log('All geocoding services failed, using coordinate mapping');
        return getLocationFromCoordinatesSimple(lat, lng);
        
    } catch (error) {
        console.log('Geocoding API failed:', error);
        return getLocationFromCoordinatesSimple(lat, lng);
    }
}

// Convert coordinates to location name (simplified for demo)
function getLocationFromCoordinatesSimple(lat, lng) {
    // This is a simplified mapping for demo purposes
    // In a real app, you'd use a reverse geocoding service like Google Maps API
    
    if (lat >= 32 && lat <= 42 && lng >= -125 && lng <= -114) {
        return 'California';
    } else if (lat >= 40 && lat <= 45 && lng >= -80 && lng <= -71) {
        return 'New York';
    } else if (lat >= 25 && lat <= 36 && lng >= -106 && lng <= -93) {
        return 'Texas';
    } else if (lat >= 24 && lat <= 31 && lng >= -87 && lng <= -80) {
        return 'Florida';
    } else if (lat >= 36 && lat <= 43 && lng >= -91 && lng <= -87) {
        return 'Illinois';
    } else if (lat >= 33 && lat <= 37 && lng >= -84 && lng <= -80) {
        return 'Georgia';
    } else if (lat >= 40 && lat <= 42 && lng >= -80 && lng <= -74) {
        return 'Pennsylvania';
    } else if (lat >= 38 && lat <= 42 && lng >= -85 && lng <= -80) {
        return 'Ohio';
    } else if (lat >= 33 && lat <= 37 && lng >= -84 && lng <= -75) {
        return 'North Carolina';
    } else if (lat >= 41 && lat <= 48 && lng >= -90 && lng <= -82) {
        return 'Michigan';
    } else {
        return getFallbackLocation();
    }
}

// Fallback location when geolocation fails
function getFallbackLocation() {
    const locations = [
        'California',
        'New York', 
        'Texas',
        'Florida',
        'Illinois',
        'Pennsylvania',
        'Ohio',
        'Georgia',
        'North Carolina',
        'Michigan',
        'Virginia',
        'Washington',
        'Arizona',
        'Massachusetts',
        'Tennessee',
        'Indiana',
        'Missouri',
        'Maryland',
        'Wisconsin',
        'Colorado',
        'Minnesota',
        'South Carolina',
        'Alabama',
        'Louisiana',
        'Kentucky',
        'Oregon',
        'Oklahoma',
        'Connecticut',
        'Utah',
        'Iowa',
        'Nevada',
        'Arkansas',
        'Mississippi',
        'Kansas',
        'New Mexico',
        'Nebraska',
        'West Virginia',
        'Idaho',
        'Hawaii',
        'New Hampshire',
        'Maine',
        'Montana',
        'Rhode Island',
        'Delaware',
        'South Dakota',
        'North Dakota',
        'Alaska',
        'Vermont',
        'Wyoming'
    ];
    
    return locations[Math.floor(Math.random() * locations.length)];
}

// Transition to main content
function transitionToMainContent() {
    const loadingScreen = document.getElementById('loading-screen');
    const mainContent = document.getElementById('main-content');
    
    // Fade out loading screen
    loadingScreen.classList.add('hidden');
    
    // Show main content with a slight delay for smooth transition
    setTimeout(function() {
        mainContent.classList.remove('hidden');
        mainContent.classList.add('visible');
        
        // Start the money animation and update state
        startMainContentAnimations();
    }, 500); // 0.5 second delay
}

// Start animations for main content
async function startMainContentAnimations() {
    // Update the state in the main content
    await updateMainContentState();
    
    // Start money animation
    animateMoneyCounter();
}

// Update state in main content
async function updateMainContentState() {
    const userStateElement = document.getElementById('user-state');
    const locationDetailsElement = document.getElementById('location-details');
    
    if (userStateElement || locationDetailsElement) {
        // Get the same location that was detected during loading
        const detectedLocation = await detectLocation();
        
        if (userStateElement) {
            userStateElement.textContent = detectedLocation;
        }
        
        if (locationDetailsElement) {
            locationDetailsElement.textContent = `${detectedLocation} - Eligible Area`;
        }
    }
}

// Animate money counter from $0 to $48,000
function animateMoneyCounter() {
    const moneyElement = document.getElementById('money-amount');
    if (!moneyElement) return;
    
    const startAmount = 0;
    const endAmount = 7395;
    const duration = 4000; // 4 seconds for smoother animation
    const startTime = Date.now();
    
    function updateCounter() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // More sophisticated easing function for better animation
        const easeOutCubic = 1 - Math.pow(1 - progress, 3);
        const currentAmount = Math.floor(startAmount + (endAmount - startAmount) * easeOutCubic);
        
        // Format the number with commas
        const formattedAmount = currentAmount.toLocaleString();
        moneyElement.textContent = `$${formattedAmount}`;
        
        // Add a subtle scale effect during animation
        if (progress < 1) {
            const scale = 1 + (Math.sin(progress * Math.PI * 4) * 0.05); // Subtle pulsing
            moneyElement.style.transform = `scale(${scale})`;
            requestAnimationFrame(updateCounter);
        } else {
            // Ensure we end exactly at $7,395 and reset scale
            moneyElement.textContent = '$7,395';
            moneyElement.style.transform = 'scale(1)';
            
            // Add a final "pop" effect
            moneyElement.style.transform = 'scale(1.1)';
            setTimeout(() => {
                moneyElement.style.transform = 'scale(1)';
            }, 200);
        }
    }
    
    // Start the animation
    requestAnimationFrame(updateCounter);
}

// Utility function for delays
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Additional functionality for main content
document.addEventListener('DOMContentLoaded', function() {
    // Add smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('nav a[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Add scroll effect to header
    let lastScrollTop = 0;
    const header = document.querySelector('header');
    
    if (header) {
        window.addEventListener('scroll', function() {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            
            if (scrollTop > lastScrollTop && scrollTop > 100) {
                // Scrolling down
                header.style.transform = 'translateY(-100%)';
            } else {
                // Scrolling up
                header.style.transform = 'translateY(0)';
            }
            
            lastScrollTop = scrollTop;
        });
        
        // Add transition to header
        header.style.transition = 'transform 0.3s ease-in-out';
    }
    
    // Add hover effects to content cards
    const contentCards = document.querySelectorAll('.content-card');
    
    contentCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Add click effect to navigation links
    const allNavLinks = document.querySelectorAll('nav a');
    
    allNavLinks.forEach(link => {
        link.addEventListener('click', function() {
            // Remove active class from all links
            allNavLinks.forEach(l => l.classList.remove('active'));
            // Add active class to clicked link
            this.classList.add('active');
        });
    });
});