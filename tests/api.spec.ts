 import { test, expect } from "@fixtures/common.fixture.js";
  
  test.describe("Restful API - Objects CRUD", () => {
    // Helper to generate unique test data
    const generateTestData = (suffix: string = "") => ({
      name: `Test Device ${Date.now()}${suffix}`,
      data: {
        color: "black",
        price: 123,
      },
    });
  
    test("GET all objects returns list", async ({ apiManager }) => {
      const resp = await apiManager.get("/objects");
  
      expect(resp.status).toBe(200);
      expect(Array.isArray(resp.body)).toBe(true);
      expect(resp.body.length).toBeGreaterThanOrEqual(0);
    });
  
    test.describe.serial("CRUD Operations - Sequential", () => {
      let createdId: string;
  
      test("POST creates new object with valid data", async ({ apiManager }) => {
        const payload = generateTestData();
  
        const resp = await apiManager.post("/objects", {
          data: payload,
        });
  
        console.log("POST Response Status:", resp.status);
        console.log("POST Response Body:", JSON.stringify(resp.body, null, 2));
  
        expect(resp.status).toBe(200);
        expect(resp.body).toHaveProperty("id");
        expect(resp.body).toHaveProperty("name", payload.name);
        expect(resp.body).toHaveProperty("data");
        expect(resp.body.data.color).toBe(payload.data.color);
        expect(resp.body.data.price).toBe(payload.data.price);
        expect(typeof resp.body.id).toBe("string");
  
        createdId = resp.body.id;
      });
  
      test("GET single object by id returns correct data", async ({
        apiManager,
      }) => {
        const resp = await apiManager.get(`/objects/${createdId}`);
  
        expect(resp.status).toBe(200);
        expect(resp.body.id).toBe(createdId);
        expect(resp.body).toHaveProperty("name");
        expect(resp.body).toHaveProperty("data");
      });
  
      test("PUT updates existing object", async ({ apiManager }) => {
        const updatePayload = generateTestData(" - Updated");
  
        const resp = await apiManager.put(`/objects/${createdId}`, {
          data: updatePayload,
        });
  
        expect(resp.status).toBe(200);
        expect(resp.body.id).toBe(createdId);
        expect(resp.body.name).toBe(updatePayload.name);
        expect(resp.body.data.color).toBe(updatePayload.data.color);
      });
  
      test("DELETE object by id removes it", async ({ apiManager }) => {
        const resp = await apiManager.delete(`/objects/${createdId}`);
  
        expect(resp.status).toBe(200);
        expect(resp.body).toBeTruthy();
      });
  
      test("GET deleted object returns 404", async ({ apiManager }) => {
        const resp = await apiManager.get(`/objects/${createdId}`);
  
        expect(resp.status).toBe(404);
      });
    });
  
    // Error scenario tests
    test.describe("Error Scenarios", () => {
      test("DELETE non-existent object returns 404", async ({ apiManager }) => {
        const fakeId = "fake-id-12345";
  
        const resp = await apiManager.delete(`/objects/${fakeId}`);
  
        expect(resp.status).toBe(404);
      });
  
      test("GET non-existent object returns 404", async ({ apiManager }) => {
        const fakeId = "fake-id-99999";
  
        const resp = await apiManager.get(`/objects/${fakeId}`);
  
        expect(resp.status).toBe(404);
      });
  
      test("PUT non-existent object returns 404", async ({ apiManager }) => {
        const fakeId = "fake-id-77777";
        const payload = generateTestData();
  
        const resp = await apiManager.put(`/objects/${fakeId}`, {
          data: payload,
        });
  
        expect(resp.status).toBe(404);
      });
    });
  
    // Edge case tests
    test.describe("Edge Cases", () => {
      test("POST with special characters in name", async ({ apiManager }) => {
        const payload = {
          name: "Device @#$% & <special> 中文",
          data: {
            color: "green",
            price: 99,
          },
        };
  
        const resp = await apiManager.post("/objects", {
          data: payload,
        });
  
        expect(resp.status).toBe(200);
        expect(resp.body.name).toContain("@#$%");
      });
  
      test("POST with zero price", async ({ apiManager }) => {
        const payload = {
          name: `Device Zero Price ${Date.now()}`,
          data: {
            color: "white",
            price: 0,
          },
        };
  
        const resp = await apiManager.post("/objects", {
          data: payload,
        });
  
        expect(resp.status).toBe(200);
        expect(resp.body.data.price).toBe(0);
      });
  
      test("POST with large price value", async ({ apiManager }) => {
        const payload = {
          name: `Device Large Price ${Date.now()}`,
          data: {
            color: "gold",
            price: 999999999,
          },
        };
  
        const resp = await apiManager.post("/objects", {
          data: payload,
        });
  
        expect(resp.status).toBe(200);
        expect(resp.body.data.price).toBe(payload.data.price);
      });
    });
  });