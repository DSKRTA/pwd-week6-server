// tests/restaurants.service.test.js
const mongoose = require('mongoose');
const restaurantService = require('../src/services/restaurants.service');
const Restaurant = require('../src/models/restaurant.model');

require('dotenv').config();

describe('RestaurantService', () => {
    beforeAll(async () => {
        await mongoose.connect(process.env.MONGODB_URI);
    });

    afterEach(async () => {
        await Restaurant.deleteMany({});
    });

    afterAll(async () => {
        await mongoose.connection.close();
    });

    test('getAllRestaurants resolves with data', async () => {
        await Restaurant.create({
            id: 1,
            name: 'Service Test Cafe',
            category: 'Cafe',
            location: 'Test Location'
        });

        const restaurants = await restaurantService.getAllRestaurants();

        expect(Array.isArray(restaurants)).toBe(true);
        expect(restaurants.length).toBe(1);
        expect(restaurants[0].name).toBe('Service Test Cafe');
    });

    test('createRestaurant appends a new entry', async () => {
        const payload = {
            name: '테스트 식당',
            category: '테스트',
            location: '가상 캠퍼스'
        };

        const created = await restaurantService.createRestaurant(payload);

        expect(created).toBeDefined();
        expect(created.id).toBe(1); // The first ID should be 1
        expect(created.name).toBe(payload.name);

        const found = await Restaurant.findById(created._id);
        expect(found).toBeTruthy();
        expect(found.name).toBe(payload.name);
    });

    test('createRestaurant rejects invalid payloads', async () => {
        const invalidPayload = { name: '누락된 식당', location: '여기' };

        await expect(
            restaurantService.createRestaurant(invalidPayload)
        ).rejects.toThrow("'category' is required");
    });
});