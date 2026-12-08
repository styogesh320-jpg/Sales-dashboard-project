// 1. Sales Data
let salesData = [
    {date:"01-01-2026", product:"Laptop", category:"Electronics", region:"South", quantity:5, price:45000},
    {date:"02-01-2026", product:"Mobile", category:"Electronics", region:"North", quantity:10, price:15000},
    {date:"03-01-2026", product:"Headphone", category:"Accessories", region:"East", quantity:15, price:2000},
    {date:"04-01-2026", product:"Keyboard", category:"Accessories", region:"West", quantity:20, price:1000},
    {date:"05-01-2026", product:"Laptop", category:"Electronics", region:"North", quantity:3, price:45000},
    {date:"06-01-2026", product:"Mobile", category:"Electronics", region:"South", quantity:12, price:15000},
    {date:"07-01-2026", product:"Mouse", category:"Accessories", region:"East", quantity:25, price:500},
    {date:"08-01-2026", product:"Headphone", category:"Accessories", region:"West", quantity:18, price:2000},
    {date:"09-01-2026", product:"Laptop", category:"Electronics", region:"East", quantity:4, price:45000},
    {date:"10-01-2026", product:"Keyboard", category:"Accessories", region:"South", quantity:30, price:1000}
];

// 2. Calculate Revenue
salesData.forEach(item => {
    item.revenue = item.quantity * item.price;
});

let productChart, regionChart, dateChart;

// 3. Currency Format
function money(value) {
    return "₹" + value.toLocaleString("en-IN");
}

// 4. Fill Filter Options
function fillFilters() {
    const filters = [
        ["productFilter", "product"],
        ["regionFilter", "region"],
        ["categoryFilter", "category"]
    ];

    filters.forEach(([id, key]) => {
        const select = document.getElementById(id);
        const current = select.value || "All";
        const values = [...new Set(salesData.map(item => item[key]))];

        select.innerHTML = '<option value="All">All</option>';

        values.forEach(value => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value;
            select.appendChild(option);
        });

        select.value = values.includes(current) ? current : "All";
    });
}

// 5. Filter Sales Data
function getFilteredData() {
    return salesData.filter(item =>
        (document.getElementById("productFilter").value === "All" ||
         item.product === document.getElementById("productFilter").value) &&

        (document.getElementById("regionFilter").value === "All" ||
         item.region === document.getElementById("regionFilter").value) &&

        (document.getElementById("categoryFilter").value === "All" ||
         item.category === document.getElementById("categoryFilter").value)
    );
}

// 6. Group Revenue
function groupRevenue(data, key) {
    let result = {};

    data.forEach(item => {
        result[item[key]] =
            (result[item[key]] || 0) + item.revenue;
    });

    return result;
}

// 7. Update Dashboard
function updateDashboard() {

    const data = getFilteredData();

    let revenue = data.reduce(
        (sum, item) => sum + item.revenue, 0
    );

    let quantity = data.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    document.getElementById("revenue").innerText =
        money(revenue);

    document.getElementById("quantity").innerText =
        quantity;

    document.getElementById("products").innerText =
        new Set(data.map(item => item.product)).size;

    document.getElementById("regions").innerText =
        new Set(data.map(item => item.region)).size;

    // Product Chart
    let productData = groupRevenue(data, "product");

    if (productChart) productChart.destroy();

    productChart = new Chart(
        document.getElementById("productChart"), {
        type: "bar",
        data: {
            labels: Object.keys(productData),
            datasets: [{
                label: "Revenue",
                data: Object.values(productData),
                backgroundColor: "#3976df"
            }]
        },
        options: { responsive: true }
    });

    // Region Chart
    let regionData = groupRevenue(data, "region");

    if (regionChart) regionChart.destroy();

    regionChart = new Chart(
        document.getElementById("regionChart"), {
        type: "pie",
        data: {
            labels: Object.keys(regionData),
            datasets: [{
                data: Object.values(regionData),
                backgroundColor: [
                    "#3976df",
                    "#27ae60",
                    "#f39c12",
                    "#9b59b6"
                ]
            }]
        },
        options: { responsive: true }
    });

    // Date Chart
    let dateData = groupRevenue(data, "date");

    let sortedDates = Object.keys(dateData).sort((a, b) => {
        const [ad, am, ay] = a.split("-").map(Number);
        const [bd, bm, by] = b.split("-").map(Number);

        return new Date(ay, am - 1, ad) -
               new Date(by, bm - 1, bd);
    });

    if (dateChart) dateChart.destroy();

    dateChart = new Chart(
        document.getElementById("dateChart"), {
        type: "line",
        data: {
            labels: sortedDates,
            datasets: [{
                label: "Revenue",
                data: sortedDates.map(date => dateData[date]),
                borderColor: "#173b75",
                backgroundColor: "#3976df",
                tension: 0.3
            }]
        },
        options: { responsive: true }
    });

    // Sales Table
    document.getElementById("salesTable").innerHTML =
        data.map(item => `
        <tr>
            <td>${item.date}</td>
            <td>${item.product}</td>
            <td>${item.category}</td>
            <td>${item.region}</td>
            <td>${item.quantity}</td>
            <td>${money(item.price)}</td>
            <td>${money(item.revenue)}</td>
        </tr>
        `).join("");
}

// 8. Filter Events
[
    "productFilter",
    "regionFilter",
    "categoryFilter"
].forEach(id => {
    document.getElementById(id).addEventListener(
        "change", updateDashboard
    );
});

// 9. CSV Upload
document.getElementById("csvUpload").addEventListener(
    "change", async function(event) {

        const file = event.target.files[0];
        if (!file) return;

        const text = await file.text();
        const lines = text.trim().split(/\r?\n/);

        const headers = lines[0].split(",")
            .map(h => h.trim().toLowerCase());

        const index = name => headers.indexOf(name);

        const required = [
            "date", "product", "category",
            "region", "quantity", "unit price"
        ];

        if (required.some(name => index(name) === -1)) {
            alert("Please check your CSV column headings.");
            return;
        }

        try {
            const imported = lines.slice(1)
                .filter(line => line.trim())
                .map(line => {
                    const cells = line.split(",")
                        .map(value => value.trim());

                    const item = {
                        date: cells[index("date")],
                        product: cells[index("product")],
                        category: cells[index("category")],
                        region: cells[index("region")],
                        quantity: Number(cells[index("quantity")]),
                        price: Number(cells[index("unit price")])
                    };

                    if (!item.date || !item.product ||
                        !item.category || !item.region ||
                        !Number.isFinite(item.quantity) ||
                        !Number.isFinite(item.price)) {
                        throw new Error("Invalid CSV data.");
                    }

                    item.revenue = item.quantity * item.price;
                    return item;
                });

            if (imported.length === 0) {
                throw new Error("No sales records found.");
            }

            salesData = imported;
            fillFilters();
            updateDashboard();

            alert("CSV uploaded successfully!");

        } catch (error) {
            alert(error.message);
        }
    }
);

// 10. Start Dashboard
fillFilters();
updateDashboard();