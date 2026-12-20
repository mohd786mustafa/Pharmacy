using Pharmacy.Models;
using System.Text.Json;

namespace Pharmacy.Services
{
    // this service class is generated with thi help of GitHun Copilot to utilize time properly and to avoid repetitive code.
    // It is a generic service class that can read and write any type of data to JSON files in the Data folder.
    // It uses System.Text.Json for serialization and deserialization.
    // It also provides methods to get, add, update, and delete medicines and sales using the generic read and write methods.
	// Author : Mohd Mustafa
	
    public class JsonDataService
    {
        private readonly string _dataFolder;
        private readonly JsonSerializerOptions _jsonOptions = new()
        {
            WriteIndented = true,
            PropertyNameCaseInsensitive = true
        };
     
        public JsonDataService(IWebHostEnvironment env)
        {
            _dataFolder = Path.Combine(env.ContentRootPath, "Data");
            if (!Directory.Exists(_dataFolder))
                Directory.CreateDirectory(_dataFolder);
        }

        private string FilePath(string name) => Path.Combine(_dataFolder, $"{name}.json");

        // Create code to generic read and write methods for any type T to read and write JSON files in the Data folder.
        // Use System.Text.Json for serialization and deserialization.
        // Use the file name as the name of the type, e.g., "medicines.json" for List<Medicine> and "sales.json" for List<Sale>.
        private List<T> ReadAll<T>(string name)
        {
            var path = FilePath(name);
            if (!File.Exists(path)) return new List<T>();
            var json = File.ReadAllText(path);
            if (string.IsNullOrWhiteSpace(json)) return new List<T>();
            return JsonSerializer.Deserialize<List<T>>(json, _jsonOptions) ?? new List<T>();
        }

        // create a generic method to write a list of any type T to a JSON file in the Data folder.
        private void WriteAll<T>(string name, List<T> items)
        {
            var json = JsonSerializer.Serialize(items, _jsonOptions);
            File.WriteAllText(FilePath(name), json);
        }

        // create methods to get, add, update, and delete medicines and sales using the generic read and write methods.
        public List<Medicine> GetMedicines()
        {
             return ReadAll<Medicine>("medicines");
        }

        // create a method to get a medicine by id
        public Medicine? GetMedicine(int id)
        {
             return ReadAll<Medicine>("medicines").FirstOrDefault(m => m.Id == id);
        }


        // create a method to add a medicine
        public Medicine AddMedicine(Medicine medicine)
        {
            
            {
                var list = ReadAll<Medicine>("medicines");
                medicine.Id = list.Any() ? list.Max(m => m.Id) + 1 : 1; // next index for insert
                list.Add(medicine);
                WriteAll("medicines", list);
                return medicine;
            }
        }

        // create a method to update a medicine
        public bool UpdateMedicine(int id, Medicine updated)
        {
            
            {
                var list = ReadAll<Medicine>("medicines");
                var existing = list.FirstOrDefault(m => m.Id == id);
                if (existing == null) return false;
                existing.FullName = updated.FullName;
                existing.Notes = updated.Notes;
                existing.ExpiryDate = updated.ExpiryDate;
                existing.Quantity = updated.Quantity;
                existing.Price = updated.Price;
                existing.Brand = updated.Brand;
                WriteAll("medicines", list);
                return true;
            }
        }

        // create a method to delete a medicine
        public bool DeleteMedicine(int id)
        {
            
            {
                var list = ReadAll<Medicine>("medicines");
                var removed = list.RemoveAll(m => m.Id == id);
                if (removed == 0) return false;
                WriteAll("medicines", list);
                return true;
            }
        }

        // -------- Sales --------
        public List<Sale> GetSales()
        {
             return ReadAll<Sale>("sales");
        }

        public (Sale? sale, string? error) AddSale(int medicineId, int quantity)
        {
            
            {
                var medicines = ReadAll<Medicine>("medicines");
                var medicine = medicines.FirstOrDefault(m => m.Id == medicineId);
                if (medicine == null) return (null, "Medicine not found");
                if (quantity <= 0) return (null, "Quantity must be greater than zero");
                if (medicine.Quantity < quantity) return (null, "Insufficient stock");

                medicine.Quantity -= quantity;
                WriteAll("medicines", medicines);

                var sales = ReadAll<Sale>("sales");
                var sale = new Sale
                {
                    Id = sales.Any() ? sales.Max(s => s.Id) + 1 : 1,
                    MedicineId = medicine.Id,
                    MedicineName = medicine.FullName,
                    QuantitySold = quantity,
                    UnitPrice = medicine.Price,
                    TotalAmount = medicine.Price * quantity,
                    SoldOn = DateTime.UtcNow
                };
                sales.Add(sale);
                WriteAll("sales", sales);
                return (sale, null);
            }
        }
    }
}
