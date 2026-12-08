const API_URL = "https://m01010883-study-me-backend.onrender.com";

const app = Vue.createApp({
    data() {
        return {
            title: "AfterSchool Academy",
            message: "Welcome to our lesson booking system!",

            cart: [],
            customerName: "",
            customerPhone: "",
            showCart: false,

            sortBy: "subject",
            sortOrder: "asc",

            lessons: [],
            lessonsReady: false,

            // Search functionality
            searchQuery: "",
            searchResults: null,
            isSearching: false,
            searchError: "",
            searchRequestId: 0,

            // Teachers functionality
            teachers: [],
            teachersReady: false,
            selectedTeacher: "",
            teacherResults: null,
            isLoadingTeachers: false,
            isFilteringTeacher: false,
            teacherError: "",
            teacherRequestId: 0,

            // Checkout functionality
            isCheckingOut: false,
            checkoutNeedsReview: false
        };
    },

    created() {
        this.loadLessons();
        this.loadTeachers();
    },

    computed: {

        validName() {
            return /^[A-Za-z]+( [A-Za-z]+)*$/.test(
                this.customerName.trim()
            );
        },

        validPhone() {
            return /^[0-9]{11}$/.test(this.customerPhone);
        },

        canCheckout() {
            return this.validName &&
                   this.validPhone &&
                   this.cart.length > 0 &&
                   this.lessonsReady &&
                   !this.isCheckingOut &&
                   !this.checkoutNeedsReview;
        },

        cartTotal() {
            return this.cart.reduce((total, lessonId) => {

                const lesson = this.lessons.find(
                    l => l.id === lessonId
                );

                return total + (lesson ? lesson.price : 0);

            }, 0);
        },

        sortedLessons() {

            let displayedLessons = [...this.lessons];

            // Apply back-end search results
            if (this.searchResults !== null) {

                const matchingIds = new Set(this.searchResults);

                displayedLessons = displayedLessons.filter(
                    lesson => matchingIds.has(lesson.id)
                );
            }

            // Apply teacher filter results
            if (this.teacherResults !== null) {

                const teacherIds = new Set(this.teacherResults);

                displayedLessons = displayedLessons.filter(
                    lesson => teacherIds.has(lesson.id)
                );
            }

            // Sort displayed lessons
            return displayedLessons.sort((a, b) => {

                let first = a[this.sortBy];
                let second = b[this.sortBy];

                let result;

                if (typeof first === "string") {

                    result = first.localeCompare(second);

                } else {

                    result = first - second;
                }

                return this.sortOrder === "asc"
                    ? result
                    : -result;
            });
        }
    },

    methods: {

        // GET request - Retrieve all lessons
        loadLessons() {

            this.lessonsReady = false;

            return fetch(API_URL + "/lessons")

                .then(response => {

                    if (!response.ok) {
                        throw new Error("Failed to load lessons");
                    }

                    return response.json();
                })

                .then(data => {

                    this.lessons = data.map(lesson => ({
                        id: lesson._id,
                        subject: lesson.topic,
                        location: lesson.location,
                        price: lesson.price,
                        spaces: lesson.space,
                        icon: lesson.icon
                    }));

                    this.lessonsReady = true;

                    this.message =
                        "Welcome to our lesson booking system!";

                    console.log("Lessons loaded successfully");

                    return true;
                })

                .catch(error => {

                    console.error(error);

                    this.message =
                        "Unable to load lessons. Please refresh the page.";

                    return false;
                });
        },

        // ========================================
        // CHALLENGE 1 - BACK-END SEARCH
        // ========================================

        searchLessons(query) {

            this.searchQuery = query;

            this.isSearching = true;
            this.searchError = "";

            const requestId = ++this.searchRequestId;

            return fetch(
                API_URL + "/search?q=" +
                encodeURIComponent(query.trim())
            )

                .then(response => {

                    if (!response.ok) {
                        throw new Error("Search request failed");
                    }

                    return response.json();
                })

                .then(data => {

                    if (requestId !== this.searchRequestId) {
                        return;
                    }

                    this.searchResults = data.map(
                        lesson => lesson._id
                    );

                    console.log("Search results:", data);
                })

                .catch(error => {

                    if (requestId !== this.searchRequestId) {
                        return;
                    }

                    console.error("Search error:", error);

                    this.searchError =
                        "Unable to search lessons. Please try again.";
                })

                .finally(() => {

                    if (requestId === this.searchRequestId) {
                        this.isSearching = false;
                    }
                });
        },

        resetSearch() {

            this.searchRequestId++;

            this.searchQuery = "";
            this.searchResults = null;
            this.searchError = "";
            this.isSearching = false;
        },

        // ========================================
        // CHALLENGE 2 - TEACHERS FUNCTIONALITY
        // ========================================

        // GET request - Retrieve all teachers
        loadTeachers() {

            this.isLoadingTeachers = true;
            this.teachersReady = false;
            this.teacherError = "";

            return fetch(API_URL + "/teachers")

                .then(response => {

                    if (!response.ok) {
                        throw new Error("Failed to load teachers");
                    }

                    return response.json();
                })

                .then(data => {

                    this.teachers = data;
                    this.teachersReady = true;

                    console.log("Teachers loaded:", data);
                })

                .catch(error => {

                    console.error("Teachers error:", error);

                    this.teacherError =
                        "Unable to load teachers. Please refresh the page.";
                })

                .finally(() => {

                    this.isLoadingTeachers = false;
                });
        },

        // Find the teacher assigned to a lesson
        getTeacherName(lessonId) {

            const matchingTeachers = this.teachers.filter(
                teacher =>
                    Array.isArray(teacher.lessonIDs) &&
                    teacher.lessonIDs.includes(lessonId)
            );

            if (matchingTeachers.length > 0) {

                return matchingTeachers.map(teacher =>
                    teacher.firstName + " " + teacher.lastName
                ).join(", ");
            }

            return "Not assigned";
        },

        // GET request - Retrieve lessons by teacher
        filterByTeacher() {

            this.teacherError = "";

            const requestId = ++this.teacherRequestId;

            // All Teachers option
            if (!this.selectedTeacher) {

                this.teacherResults = null;
                this.isFilteringTeacher = false;

                return;
            }

            this.isFilteringTeacher = true;

            return fetch(
                API_URL + "/teachers/" +
                encodeURIComponent(this.selectedTeacher) +
                "/lessons"
            )

                .then(response => {

                    if (!response.ok) {

                        throw new Error(
                            "Failed to retrieve teacher lessons"
                        );
                    }

                    return response.json();
                })

                .then(data => {

                    if (requestId !== this.teacherRequestId) {
                        return;
                    }

                    this.teacherResults = data.map(
                        lesson => lesson._id
                    );

                    console.log("Teacher lessons:", data);
                })

                .catch(error => {

                    if (requestId !== this.teacherRequestId) {
                        return;
                    }

                    console.error(error);

                    this.teacherResults = [];

                    this.teacherError =
                        "Unable to load teacher lessons.";
                })

                .finally(() => {

                    if (requestId === this.teacherRequestId) {

                        this.isFilteringTeacher = false;
                    }
                });
        },

        resetTeacherFilter() {

            this.teacherRequestId++;

            this.selectedTeacher = "";
            this.teacherResults = null;
            this.isFilteringTeacher = false;

            if (this.teachersReady) {
                this.teacherError = "";
            }
        },

        // ========================================
        // SHOPPING CART
        // ========================================

        addToCart(lesson) {

            if (this.isCheckingOut ||
                this.checkoutNeedsReview ||
                !this.lessonsReady) {

                return;
            }

            if (lesson.spaces > 0) {

                this.cart.push(lesson.id);

                lesson.spaces--;
            }
        },

        removeFromCart(index) {

            if (this.isCheckingOut ||
                this.checkoutNeedsReview) {

                return;
            }

            const lessonId = this.cart[index];

            const lesson = this.lessons.find(
                l => l.id === lessonId
            );

            if (lesson) {

                lesson.spaces++;
            }

            this.cart.splice(index, 1);
        },

        // ========================================
        // CHECKOUT PROCESS
        // ========================================

        checkout() {

            if (!this.canCheckout) {
                return;
            }

            this.isCheckingOut = true;

            let orderAttempted = false;

            const quantities = {};

            this.cart.forEach(lessonId => {

                quantities[lessonId] =
                    (quantities[lessonId] || 0) + 1;
            });

            const order = {

                name: this.customerName.trim(),

                phone: this.customerPhone,

                lessons: Object.keys(quantities).map(id => ({
                    lessonId: id,
                    spaces: quantities[id]
                }))
            };

            let updates = [];

            // Check current lesson availability
            return fetch(API_URL + "/lessons")

                .then(response => {

                    if (!response.ok) {

                        throw new Error(
                            "Could not check lesson availability"
                        );
                    }

                    return response.json();
                })

                .then(serverLessons => {

                    updates = order.lessons.map(item => {

                        const lesson = serverLessons.find(
                            l => l._id === item.lessonId
                        );

                        if (!lesson ||
                            lesson.space < item.spaces) {

                            throw new Error(
                                "Not enough available spaces"
                            );
                        }

                        return {
                            id: item.lessonId,
                            space: lesson.space - item.spaces
                        };
                    });

                    // POST request - Save order
                    orderAttempted = true;

                    return fetch(API_URL + "/orders", {

                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify(order)
                    });
                })

                .then(response => {

                    if (!response.ok) {

                        throw new Error("Failed to save order");
                    }

                    return response.json();
                })

                .then(savedOrder => {

                    console.log("Order saved:", savedOrder);

                    // PUT requests - Update available spaces
                    const requests = updates.map(lesson => {

                        return fetch(
                            API_URL + "/lessons/" + lesson.id,
                            {

                                method: "PUT",

                                headers: {
                                    "Content-Type": "application/json"
                                },

                                body: JSON.stringify({
                                    space: lesson.space
                                })
                            }
                        )

                        .then(response => {

                            if (!response.ok) {

                                throw new Error(
                                    "Failed to update lesson"
                                );
                            }

                            return response.json();
                        });
                    });

                    return Promise.all(requests);
                })

                .then(() => {

                    this.cart = [];
                    this.customerName = "";
                    this.customerPhone = "";
                    this.showCart = false;

                    this.resetSearch();
                    this.resetTeacherFilter();

                    alert("Order submitted successfully!");

                    // Refresh lessons from MongoDB
                    return this.loadLessons();
                })

                .catch(error => {

                    console.error("Checkout error:", error);

                    if (orderAttempted) {

                        this.checkoutNeedsReview = true;

                        alert(
                            "Checkout could not be confirmed. " +
                            "Check MongoDB before trying again " +
                            "to avoid duplicate orders."
                        );

                    } else {

                        alert(
                            "Checkout failed: " + error.message
                        );
                    }
                })

                .finally(() => {

                    this.isCheckingOut = false;
                });
        }
    }
});

app.mount("#app");