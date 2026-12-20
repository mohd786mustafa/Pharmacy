namespace Pharmacy.Models
{
    public class Sale
    {
        public int Id { get; set; }
        public int MedicineId { get; set; }
        public string MedicineName { get; set; } = string.Empty;
        public int QuantitySold { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalAmount { get; set; }
        public DateTime SoldOn { get; set; } = DateTime.UtcNow;
    }
}
