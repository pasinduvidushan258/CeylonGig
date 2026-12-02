package com.example.gig_service.service.impl;

import com.example.gig_service.exception.CategoryNotFoundException;
import com.example.gig_service.model.Category;
import com.example.gig_service.repository.CategoryRepository;
import com.example.gig_service.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;

    @Override
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @Override
    public Category getCategoryById(String categoryId) {
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new CategoryNotFoundException(categoryId));
    }

    @Override
    public Category createCategory(Category category) {
        if (category == null) {
            throw new IllegalArgumentException("Category is required");
        }
        if (category.getName() == null || category.getName().isBlank()) {
            throw new IllegalArgumentException("Category name is required");
        }

        category.setId(null);
        category.setName(category.getName().trim());
        category.setSlug(resolveSlug(category));

        if (categoryRepository.existsBySlug(category.getSlug())) {
            throw new IllegalArgumentException("Category slug already exists");
        }
        if (categoryRepository.findByNameIgnoreCase(category.getName()).isPresent()) {
            throw new IllegalArgumentException("Category name already exists");
        }

        return categoryRepository.save(category);
    }

    @Override
    public Category updateCategory(String categoryId, Category category) {
        Category existing = getCategoryById(categoryId);
        if (category == null) {
            throw new IllegalArgumentException("Category is required");
        }
        if (category.getName() != null) {
            String name = category.getName().trim();
            if (name.isEmpty()) {
                throw new IllegalArgumentException("Category name cannot be blank");
            }
            categoryRepository.findByNameIgnoreCase(name)
                    .filter(found -> !found.getId().equals(categoryId))
                    .ifPresent(found -> {
                        throw new IllegalArgumentException("Category name already exists");
                    });
            existing.setName(name);
        }
        if (category.getDescription() != null) {
            existing.setDescription(category.getDescription());
        }

        String slug = category.getSlug() != null && !category.getSlug().isBlank()
                ? normalizeSlug(category.getSlug())
                : createSlug(existing.getName());
        if (!slug.equals(existing.getSlug())
                && categoryRepository.existsBySlug(slug)) {
            throw new IllegalArgumentException("Category slug already exists");
        }
        existing.setSlug(slug);
        return categoryRepository.save(existing);
    }

    @Override
    public void deleteCategory(String categoryId) {
        if (!categoryRepository.existsById(categoryId)) {
            throw new CategoryNotFoundException(categoryId);
        }
        categoryRepository.deleteById(categoryId);
    }

    private String resolveSlug(Category category) {
        return category.getSlug() == null || category.getSlug().isBlank()
                ? createSlug(category.getName())
                : normalizeSlug(category.getSlug());
    }

    private String createSlug(String value) {
        return normalizeSlug(value);
    }

    private String normalizeSlug(String value) {
        return value.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
    }
}
