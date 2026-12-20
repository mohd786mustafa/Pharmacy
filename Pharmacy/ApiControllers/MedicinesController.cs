using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Pharmacy.Models;
using Pharmacy.Services;

namespace Pharmacy.ApiControllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MedicinesController : ControllerBase
    {
        private readonly JsonDataService _data;
        public MedicinesController(JsonDataService data) => _data = data;

        [HttpGet]
        public IActionResult GetAll([FromQuery] string? search)
        {
            var list = _data.GetMedicines();
            if (!string.IsNullOrWhiteSpace(search))
            {
                list = list.Where(m =>
                    m.FullName.Contains(search, StringComparison.OrdinalIgnoreCase)).ToList();
            }
            return Ok(list);
        }

        [HttpGet("{id}")]
        public IActionResult Get(int id)
        {
            var m = _data.GetMedicine(id);
            return m == null ? NotFound() : Ok(m);
        }

        [HttpPost]
        public IActionResult Create([FromBody] Medicine medicine)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var created = _data.AddMedicine(medicine);
            return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
        }

        [HttpPut("{id}")]
        public IActionResult Update(int id, [FromBody] Medicine medicine)
        {
            return _data.UpdateMedicine(id, medicine) ? NoContent() : NotFound();
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            return _data.DeleteMedicine(id) ? NoContent() : NotFound();
        }
    }
}