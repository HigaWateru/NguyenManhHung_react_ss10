"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
class Passenger {
    constructor(name, passportNumber) {
        this.name = name;
        this.passportNumber = passportNumber;
        this.passengerId = Passenger.idCounter++;
    }
    getDetails() {
        return `[ID=${this.passengerId}, Name=${this.name}, Passport=${this.passportNumber}]`;
    }
}
Passenger.idCounter = 1;
class Flight {
    constructor(flightNumber, origin, destination, departureTime, capacity) {
        this.flightNumber = flightNumber;
        this.origin = origin;
        this.destination = destination;
        this.departureTime = departureTime;
        this.capacity = capacity;
        this.bookedSeats = 0;
    }
    bookSeat() {
        if (this.isFull())
            return false;
        this.bookedSeats++;
        return true;
    }
    isFull() {
        return this.bookedSeats >= this.capacity;
    }
}
class DomesticFlight extends Flight {
    calculateBaggageFee(weight) {
        return weight * 50000;
    }
}
class InternationalFlight extends Flight {
    calculateBaggageFee(weight) {
        return weight * 10;
    }
}
class Booking {
    constructor(passenger, flight, numberOfTickets, baggageWeight) {
        this.passenger = passenger;
        this.flight = flight;
        this.numberOfTickets = numberOfTickets;
        this.baggageWeight = baggageWeight;
        this.bookingId = Booking.bookingCounter++;
        this.totalCost = this.numberOfTickets * 200 + this.flight.calculateBaggageFee(this.baggageWeight);
    }
    getBookingDetails() {
        return `[ID=${this.bookingId}, Passenger=${this.passenger.name}, Flight=${this.flight.flightNumber}, Tickets=${this.numberOfTickets}, TotalCost=${this.totalCost}]`;
    }
}
Booking.bookingCounter = 1;
class GenericRepository {
    constructor() {
        this.items = [];
    }
    add(item) {
        this.items.push(item);
    }
    getAll() {
        return this.items;
    }
    find(predicate) {
        return this.items.find(predicate);
    }
    findIndex(predicate) {
        return this.items.findIndex(predicate);
    }
    remove(predicate) {
        this.items = this.items.filter(item => !predicate(item));
    }
}
class AirlineManager {
    constructor() {
        this.flightRepo = new GenericRepository();
        this.passengerRepo = new GenericRepository();
        this.bookingRepo = new GenericRepository();
    }
    addFlight(flight) {
        this.flightRepo.add(flight);
    }
    addPassenger(name, passportNumber) {
        const p = new Passenger(name, passportNumber);
        this.passengerRepo.add(p);
        return p;
    }
    createBooking(passengerId, flightNumber, numberOfTickets, baggageWeight) {
        const passenger = this.passengerRepo.find(p => p.passengerId === passengerId);
        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
        if (!passenger || !flight || flight.isFull())
            return null;
        for (let i = 0; i < numberOfTickets; i++)
            if (!flight.bookSeat())
                return null;
        const booking = new Booking(passenger, flight, numberOfTickets, baggageWeight);
        this.bookingRepo.add(booking);
        return booking;
    }
    cancelBooking(bookingId) {
        this.bookingRepo.remove(b => b.bookingId === bookingId);
    }
    listAvailableFlights(origin, destination) {
        return this.flightRepo.getAll().filter(f => f.origin === origin && f.destination === destination && !f.isFull());
    }
    listBookingsByPassenger(passengerId) {
        return this.bookingRepo.getAll().filter(b => b.passenger.passengerId === passengerId);
    }
    calculateTotalRevenue() {
        return this.bookingRepo.getAll().reduce((sum, b) => sum + b.totalCost, 0);
    }
    countFlightsByType() {
        return this.flightRepo.getAll().reduce((acc, f) => {
            if (f instanceof DomesticFlight)
                acc.domestic++;
            else if (f instanceof InternationalFlight)
                acc.international++;
            return acc;
        }, { domestic: 0, international: 0 });
    }
    updateFlightTime(flightNumber, newDepartureTime) {
        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
        if (flight)
            flight.departureTime = newDepartureTime;
    }
    getFlightPassengerList(flightNumber) {
        return this.bookingRepo.getAll().filter(b => b.flight.flightNumber === flightNumber).map(b => b.passenger.name);
    }
}
const readlineSync = __importStar(require("readline-sync"));
const manager = new AirlineManager();
function mainMenu() {
    let choice;
    do {
        console.log("\n_____________ MENU ____________");
        console.log("1. Thêm hành khách mới");
        console.log("2. Thêm chuyến bay mới");
        console.log("3. Tạo giao dịch đặt vé");
        console.log("4. Hủy giao dịch đặt vé");
        console.log("5. Hiển thị danh sách chuyến bay còn trống");
        console.log("6. Hiển thị danh sách vé đã đặt của hành khách");
        console.log("7. Tính tổng doanh thu của hãng");
        console.log("8. Đếm số lượng chuyến bay nội địa/quốc tế");
        console.log("9. Cập nhật giờ bay");
        console.log("10. Xem danh sách hành khách của một chuyến bay");
        console.log("11. Thoát");
        console.log("__________________________________");
        choice = parseInt(readlineSync.question("Nhap lua chon: "));
        switch (choice) {
            case 1: {
                const name = readlineSync.question("Nhap ten hanh khach: ");
                const passport = readlineSync.question("Nhap so ho chieu: ");
                const p = manager.addPassenger(name, passport);
                console.log("Them thanh cong:", p.getDetails());
                break;
            }
            case 2: {
                const type = readlineSync.question("Loai chuyen bay (1-Noi dia, 2-Quoc te): ");
                const flightNumber = readlineSync.question("Nhap so hieu chuyen bay: ");
                const origin = readlineSync.question("Nhap noi di: ");
                const destination = readlineSync.question("Nhap noi den: ");
                const time = readlineSync.question("Nhap thoi gian khoi hanh (YYYY-MM-DD HH:mm): ");
                const capacity = parseInt(readlineSync.question("Nhap suc chua: "));
                let flight;
                if (type === "1")
                    flight = new DomesticFlight(flightNumber, origin, destination, new Date(time), capacity);
                else
                    flight = new InternationalFlight(flightNumber, origin, destination, new Date(time), capacity);
                manager.addFlight(flight);
                console.log("Da them chuyen bay thanh cong.");
                break;
            }
            case 3: {
                const passengerId = parseInt(readlineSync.question("Nhap ID hanh khach: "));
                const flightNumber = readlineSync.question("Nhap so hieu chuyen bay: ");
                const tickets = parseInt(readlineSync.question("Nhap so luong ve: "));
                const baggage = parseFloat(readlineSync.question("Nhap trong luong hanh ly: "));
                const booking = manager.createBooking(passengerId, flightNumber, tickets, baggage);
                if (booking)
                    console.log("Dat ve thanh cong:", booking.getBookingDetails());
                else
                    console.log("Dat ve that bai (khong tim thay hoac het cho).");
                break;
            }
            case 4: {
                const bookingId = parseInt(readlineSync.question("Nhap ID booking can huy: "));
                manager.cancelBooking(bookingId);
                console.log("Da huy booking (neu ton tai).");
                break;
            }
            case 5: {
                const origin = readlineSync.question("Nhap noi di: ");
                const destination = readlineSync.question("Nhap noi den: ");
                const flights = manager.listAvailableFlights(origin, destination);
                if (flights.length === 0)
                    console.log("Khong co chuyen bay nao con trong.");
                else
                    flights.forEach(f => console.log(f));
                break;
            }
            case 6: {
                const passengerId = parseInt(readlineSync.question("Nhap ID hanh khach: "));
                const bookings = manager.listBookingsByPassenger(passengerId);
                if (bookings.length === 0)
                    console.log("Khong co booking nao.");
                else
                    bookings.forEach(b => console.log(b.getBookingDetails()));
                break;
            }
            case 7: {
                console.log("Tong doanh thu:", manager.calculateTotalRevenue());
                break;
            }
            case 8: {
                const count = manager.countFlightsByType();
                console.log("So chuyen noi dia:", count.domestic);
                console.log("So chuyen quoc te:", count.international);
                break;
            }
            case 9: {
                const flightNumber = readlineSync.question("Nhap so hieu chuyen bay: ");
                const newTime = readlineSync.question("Nhap thoi gian moi (YYYY-MM-DD HH:mm): ");
                manager.updateFlightTime(flightNumber, new Date(newTime));
                console.log("Da cap nhat thoi gian.");
                break;
            }
            case 10: {
                const flightNumber = readlineSync.question("Nhap so hieu chuyen bay: ");
                const list = manager.getFlightPassengerList(flightNumber);
                if (list.length === 0)
                    console.log("Khong co hanh khach nao.");
                else
                    list.forEach(name => console.log(name));
                break;
            }
            case 11: {
                console.log("Thoat chuong trinh.");
                return;
            }
            default: console.log("Lua chon khong hop le.");
        }
    } while (choice != 11);
}
mainMenu();
