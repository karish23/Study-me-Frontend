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

            lessons: [
                {
                    id: 1,
                    subject: "Mathematics",
                    location: "Hendon",
                    price: 100,
                    spaces: 5,
                    icon: "fa-calculator"
                },
                {
                    id: 2,
                    subject: "English",
                    location: "Colindale",
                    price: 80,
                    spaces: 5,
                    icon: "fa-book-open"
                },
                {
                    id: 3,
                    subject: "Science",
                    location: "Brent Cross",
                    price: 90,
                    spaces: 5,
                    icon: "fa-flask"
                },
                {
                    id: 4,
                    subject: "Coding",
                    location: "Finchley",
                    price: 120,
                    spaces: 5,
                    icon: "fa-code"
                },
                {
                    id: 5,
                    subject: "Art",
                    location: "Wembley",
                    price: 70,
                    spaces: 5,
                    icon: "fa-palette"
                },
                {
                    id: 6,
                    subject: "Music",
                    location: "Edgware",
                    price: 85,
                    spaces: 5,
                    icon: "fa-music"
                },
                {
                    id: 7,
                    subject: "Football",
                    location: "Barnet",
                    price: 60,
                    spaces: 5,
                    icon: "fa-futbol"
                },
                {
                    id: 8,
                    subject: "Geography",
                    location: "Camden",
                    price: 75,
                    spaces: 5,
                    icon: "fa-earth-europe"
                },
                {
                    id: 9,
                    subject: "History",
                    location: "Harrow",
                    price: 65,
                    spaces: 5,
                    icon: "fa-landmark"
                },
                {
                    id: 10,
                    subject: "French",
                    location: "Golders Green",
                    price: 95,
                    spaces: 5,
                    icon: "fa-language"
                }
            ]
        };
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
           this.cart.length > 0;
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
        return [...this.lessons].sort((a, b) => {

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
        checkout() {
    if (this.canCheckout) {
        alert("Order submitted successfully! (Demo)");

        this.cart = [];
        this.customerName = "";
        this.customerPhone = "";
        this.showCart = false;
    }
},
    addToCart(lesson) {
        if (lesson.spaces > 0) {
            this.cart.push(lesson.id);
            lesson.spaces--;
        }
    },

    removeFromCart(index) {
        const lessonId = this.cart[index];

        const lesson = this.lessons.find(
            l => l.id === lessonId
        );

        if (lesson) {
            lesson.spaces++;
        }

        this.cart.splice(index, 1);
    }
}
});

app.mount("#app");