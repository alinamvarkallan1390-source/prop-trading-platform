using System.Text.Json;

namespace PropTrading.Web.Helpers
{
    public class JsonFileStorage
    {
        private readonly string _basePath;
        private static readonly SemaphoreSlim _semaphore = new SemaphoreSlim(1, 1);

        public JsonFileStorage(IWebHostEnvironment env)
        {
            _basePath = Path.Combine(env.ContentRootPath, "App_Data");
            if (!Directory.Exists(_basePath))
            {
                Directory.CreateDirectory(_basePath);
            }
        }

        public async Task<List<T>> LoadAsync<T>(string fileName)
        {
            var filePath = Path.Combine(_basePath, fileName);
            if (!File.Exists(filePath))
            {
                return new List<T>();
            }

            await _semaphore.WaitAsync();
            try
            {
                var json = await File.ReadAllTextAsync(filePath);
                if (string.IsNullOrWhiteSpace(json)) return new List<T>();

                var options = new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                };
                return JsonSerializer.Deserialize<List<T>>(json, options) ?? new List<T>();
            }
            catch
            {
                return new List<T>();
            }
            finally
            {
                _semaphore.Release();
            }
        }

        public async Task<T?> LoadSingleAsync<T>(string fileName) where T : class, new()
        {
            var filePath = Path.Combine(_basePath, fileName);
            if (!File.Exists(filePath))
            {
                return new T();
            }

            await _semaphore.WaitAsync();
            try
            {
                var json = await File.ReadAllTextAsync(filePath);
                if (string.IsNullOrWhiteSpace(json)) return new T();

                var options = new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                };
                return JsonSerializer.Deserialize<T>(json, options) ?? new T();
            }
            catch
            {
                return new T();
            }
            finally
            {
                _semaphore.Release();
            }
        }

        public async Task SaveAsync<T>(string fileName, T data)
        {
            var filePath = Path.Combine(_basePath, fileName);
            await _semaphore.WaitAsync();
            try
            {
                var options = new JsonSerializerOptions
                {
                    WriteIndented = true,
                    PropertyNameCaseInsensitive = true
                };
                var json = JsonSerializer.Serialize(data, options);
                await File.WriteAllTextAsync(filePath, json);
            }
            finally
            {
                _semaphore.Release();
            }
        }
    }
}
