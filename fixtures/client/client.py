import requests

API_BASE = "https://api.acme.test/v1"

def get_customer(customer_id, status="active"):
    response = requests.get(f"{API_BASE}/customers/{customer_id}", params={"status": status})
    data = response.json()
    return {"name": data["full_name"], "tier": data["plan"]}

def create_customer(name):
    return requests.post(f"{API_BASE}/customers", json={"name": name}).json()
