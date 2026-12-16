# Direct test information format

When skipping the planning phase, `--test-information` takes a JSON
object with these fields:

| Field | Required | Description |
|-------|----------|-------------|
| `name` | yes | Human-readable test name |
| `test_case` | yes | Free-text description of what the test should do. Be detailed: list the steps, what to click, what to verify. The more specific, the better the generated test. |
| `url_override` | one of these | Direct URL to test against. Use for arbitrary URLs not configured in mabl. |
| `deployment_id` | one of these | Deployment ID from mabl. Resolves to the correct URL + app + environment automatically. Preferred when the URL is already configured. |
| `application_id` | no | Application ID. The planner picks this automatically when using `deployment_id`. Only needed with `url_override` if you want the test scoped to a specific app. |
| `environment_id` | no | Environment ID. Same as above — automatic with `deployment_id`. |
| `credentials_id` | no | Credentials ID for authenticated tests. Omit if the test doesn't require login. |

Example:

```json
{
  "name": "Checkout flow - guest user",
  "test_case": "Navigate to the product page, add an item to cart, proceed to checkout as a guest, fill in shipping details, and verify the order confirmation page shows a confirmation number.",
  "url_override": "https://staging.shop.example.com"
}
```
