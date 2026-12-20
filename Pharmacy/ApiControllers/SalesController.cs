using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Pharmacy.Services;

namespace Pharmacy.ApiControllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SalesController : ControllerBase
    {
        private readonly JsonDataService _data;
        public SalesController(JsonDataService data) => _data = data;

        public record SaleRequest(int MedicineId, int Quantity);

        [HttpGet]
        public IActionResult GetAll() => Ok(_data.GetSales());

        [HttpPost]
        public IActionResult Create([FromBody] SaleRequest request)
        {
            var (sale, error) = _data.AddSale(request.MedicineId, request.Quantity);
            if (error != null) return BadRequest(new { message = error });
            return Ok(sale);
        }
    }
}
